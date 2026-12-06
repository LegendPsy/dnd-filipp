// Свои тексты умений класса «Волшебник», его традиций и вариантов выбора (тред «Описать умения классов своими словами»).
// Правила письма: texts/README.md, раздел «Умения классов». Тексты разбиты по файлам: класс, школы «Книги игрока», прочие традиции.
import { wizardClassTexts } from './wizard-class.js';
import { wizardSchoolTexts } from './wizard-schools.js';
import { wizardTraditionTexts } from './wizard-traditions.js';

/** @type {Record<string, import('../../../types.js').FeatText>} */
export const wizardTexts = { ...wizardClassTexts, ...wizardSchoolTexts, ...wizardTraditionTexts };
