// РИСУНКИ БРОСКОВ ПО ЧАСТЯМ (как устроено: index.js рядом). Новая часть: import * as имя from './имя-rolls.js' и строка в списке.
// Свою форму называть с именем части впереди («druid-roots»), чтобы не совпала с чужой.

import * as common from './common-rolls.js';

/** @typedef {{BOOK: Record<string, import('../../roll-fx/book.js').Line>, FORMS?: Record<string, (c: import('../../roll-fx/forms.js').Cast) => void>, deed?: (S: import('../../roll-fx/stage.js').Fx, o: {e: any, dice: import('../../roll-fx/stage.js').Seen[]}) => (() => void) | void}} RollPart
 *   deed — у броска к20 есть своё дело (захват, засада): сцена вокруг самого кубика; узнаёт свой бросок сама и возвращает, что сделать, когда кубик ударил о лист */
/** @type {RollPart[]} */
export const PARTS = [
  common,
import * as cantrips from './cantrips-rolls.js';

/** @typedef {{BOOK: Record<string, import('../../roll-fx/book.js').Line>, FORMS?: Record<string, (c: import('../../roll-fx/forms.js').Cast) => void>}} RollPart */
/** @type {RollPart[]} */
export const PARTS = [
  cantrips,
];
/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const PART_BOOK = Object.assign({}, ...PARTS.map((p) => p.BOOK));
/** @type {Record<string, (c: import('../../roll-fx/forms.js').Cast) => void>} */
export const PART_FORMS = Object.assign({}, ...PARTS.map((p) => p.FORMS));
/** Дело, ради которого бросают к20. @type {NonNullable<RollPart['deed']>} */
export const partDeed = (S, o) => { for (const p of PARTS) { const hit = p.deed?.(S, o); if (hit) return hit; } return undefined; };
