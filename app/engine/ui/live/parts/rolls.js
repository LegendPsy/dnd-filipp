// РИСУНКИ БРОСКОВ ПО ЧАСТЯМ (как устроено: index.js рядом). Новая часть: import * as имя from './имя-rolls.js' и строка в списке.
// Свою форму называть с именем части впереди («druid-roots»), чтобы не совпала с чужой.

import * as common from './common-rolls.js';
import * as cantrips from './cantrips-rolls.js';
import * as circle1 from './circle1-rolls.js';
import * as warlock from './warlock-rolls.js';
import * as ranger from './ranger-rolls.js';
import * as druid from './druid-rolls.js';
import * as surgeA from './surge-a-rolls.js';
import * as bard from './bard-rolls.js';
import * as spells2b from './spells2b-rolls.js';
import * as spells2a from './spells2a-rolls.js';
import * as spells3a from './spells3a-rolls.js';
import * as spells1b from './spells1b-rolls.js';
import * as spells3b from './spells3b-rolls.js';
import * as spells5b from './spells5b-rolls.js';
import * as spells4b from './spells4b-rolls.js';
import * as spells2c from './spells2c-rolls.js';
import * as spells5a from './spells5a-rolls.js';
import * as sorcerer from './sorcerer-rolls.js';
import * as rogue from './rogue-rolls.js';
import * as meta from './meta-rolls.js';
import * as spells4a from './spells4a-rolls.js';
import * as barbarian from './barbarian-rolls.js';
import * as paladin from './paladin-rolls.js';
import * as fighter from './fighter-rolls.js';
import * as cleric2 from './cleric2-rolls.js';
import * as cleric from './cleric-rolls.js';
import * as maneuvers from './maneuvers-rolls.js';
import * as monk2 from './monk2-rolls.js';
import * as artificer from './artificer-rolls.js';
import * as wizard from './wizard-rolls.js';
import * as monk from './monk-rolls.js';
import * as items from './items-rolls.js';
import * as feats from './feats-rolls.js';
import * as spells6a from './spells6a-rolls.js';
import * as spells78 from './spells78-rolls.js';
import * as spells89 from './spells89-rolls.js';
import * as races from './races-rolls.js';
import * as races2 from './races2-rolls.js';
import * as races3 from './races3-rolls.js';
import * as items2 from './items2-rolls.js';
import * as spells67 from './spells67-rolls.js';

/** Что метамагия делает с броском: кубики, откуда брошены, вещество удара, вид урона до «Преобразованного» и после. @typedef {(o: {S: import('../../roll-fx/stage.js').Fx, dice: import('../../roll-fx/stage.js').Seen[], from: {x: number, y: number}, m: string, was: string, to: string}) => void} Meta */
/** @typedef {{META?: Record<string, Meta>, DEED?: string[], BOOK?: Record<string, import('../../roll-fx/book.js').Line>, GROW?: Record<string, any>, REDO?: Record<string, Redo>, LESS?: string[], FORMS?: Record<string, (c: import('../../roll-fx/forms.js').Cast) => void>, GIFTS?: Record<string, (S: import('../../roll-fx/stage.js').Fx, d: import('../../roll-fx/stage.js').Seen, opts?: any) => void>, deed?: (S: import('../../roll-fx/stage.js').Fx, o: {e: any, dice: import('../../roll-fx/stage.js').Seen[], hurt?: string}) => (() => void) | void}} RollPart
 *   deed — у броска к20 есть своё дело (захват, засада): сцена вокруг самого кубика; узнаёт свой бросок сама и возвращает, что сделать, когда кубик ударил о лист */
/** @type {RollPart[]} */
export const PARTS = [
  common,
  cantrips,
  circle1,
  warlock,
  ranger,
  druid,
  surgeA,
  bard,
  spells2b,
  spells2a,
  spells3a,
  spells1b,
  spells3b,
  spells5b,
  spells4b,
  spells2c,
  spells5a,
  sorcerer,
  rogue,
  meta,
  spells4a,
  barbarian,
  paladin,
  fighter,
  cleric2,
  cleric,
  maneuvers,
  monk2,
  artificer,
  wizard,
  monk,
  items,
  feats,
  spells6a,
  spells78,
  spells89,
  races,
  races2,
  races3,
  items2,
  spells67,
];
/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const PART_BOOK = Object.assign({}, ...PARTS.map((p) => p.BOOK));
/** @type {Record<string, (c: import('../../roll-fx/forms.js').Cast) => void>} */
export const PART_FORMS = Object.assign({}, ...PARTS.map((p) => p.FORMS));
/** Новый кубик рождается из лежащего: имя умения → сцена. Она зовёт go(кубик), когда пора вылететь; вернёт, что сделать с новым.
 * @type {Record<string, (S: import('../../roll-fx/stage.js').Fx, dice: import('../../roll-fx/stage.js').Seen[], go: (d?: import('../../roll-fx/stage.js').Seen) => void) => ((got: import('../../roll-fx/stage.js').Seen[]) => void) | void>} */
export const PART_GROW = Object.assign({}, ...PARTS.map((p) => p.GROW));
/** @typedef {(S: import('../../roll-fx/stage.js').Fx, r: import('../../roll-fx/change.js').Redo, go: (way?: {a: number, k: number}) => void) => void} Redo */
/** Чем это умение заставляет лежащий кубик упасть заново. Нет своего рисунка: общая причина из roll-fx/change.js. @type {Record<string, Redo>} */
export const PART_REDO = Object.assign({}, ...PARTS.map((p) => p.REDO));
/** Умения, чьи кубики гасят урон со своим рисунком (сцена в deed). @type {string[]} */
export const PART_LESS = PARTS.flatMap((p) => p.LESS || []);
/** Прибавка числом, без своей кости: имя умения → что прилетает к лежащему к20. @type {Record<string, (S: import('../../roll-fx/stage.js').Fx, d: import('../../roll-fx/stage.js').Seen, opts?: any) => void>} */
export const PART_GIFTS = Object.assign({}, ...PARTS.map((p) => p.GIFTS));
/** Метамагия у броска: играет вместе с рисунком самого удара и меняет его. @type {Record<string, Meta>} */
export const PART_META = Object.assign({}, ...PARTS.map((p) => p.META));
/** Умения, чей кубик ничего не бьёт, а решает (таблица всплеска), со своим рисунком в deed. @type {string[]} */
export const PART_DEED = PARTS.flatMap((p) => p.DEED || []);
/** Дело, ради которого бросают к20. @type {NonNullable<RollPart['deed']>} */
export const partDeed = (S, o) => { for (const p of PARTS) { const hit = p.deed?.(S, o); if (hit) return hit; } return undefined; };
