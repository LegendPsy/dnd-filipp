// РИСУНКИ БРОСКОВ ПО ЧАСТЯМ (как устроено: index.js рядом). Новая часть: import * as имя from './имя-rolls.js' и строка в списке.
// Свою форму называть с именем части впереди («druid-roots»), чтобы не совпала с чужой.

import * as cantrips from './cantrips-rolls.js';
import * as circle1 from './circle1-rolls.js';

/** @typedef {{BOOK: Record<string, import('../../roll-fx/book.js').Line>, FORMS?: Record<string, (c: import('../../roll-fx/forms.js').Cast) => void>}} RollPart */
/** @type {RollPart[]} */
export const PARTS = [
  cantrips,
  circle1,
];
/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const PART_BOOK = Object.assign({}, ...PARTS.map((p) => p.BOOK));
/** @type {Record<string, (c: import('../../roll-fx/forms.js').Cast) => void>} */
export const PART_FORMS = Object.assign({}, ...PARTS.map((p) => p.FORMS));
