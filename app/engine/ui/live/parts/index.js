// СЦЕНЫ ПО ЧАСТЯМ. Эффекты рисуют несколько работ сразу, и каждая держит своё в своих файлах; общие списки (holds/index.js,
// panel-own.js, glass-mats.js, roll-fx/book.js) только собирают их. Чужой файл и общий список часть не правит.
//
// НОВАЯ ЧАСТЬ «имя» — до четырёх файлов и по строке в сборщике (строки разных частей git сводит сам, см. .gitattributes):
//   имя.js        сцены плитки → строка здесь
//                   HOLDS  заклинание с концентрацией → сцена (сама втягивается в знак «Держу»)
//                   WAYS   умение или заклинание без броска → [сцена, сколько мс]
//                   GUARDS реакция, что гасит урон → сцена у полосы хитов, в неё бьёт рана (../body.js)
//                   ROWS   строка волны дикой магии → сцена с самим героем (../surge.js; помощники: surge-draw.js)
//                 помощники: ../kit.js, ../holds/world.js, ../holds/first.js (foe, some, coat, round), ../ways.js (carry, other, card)
//   имя-mats.js   материалы включённой плитки (MATS) → строка в mats.js
//   имя-rolls.js  рисунки бросков: BOOK (что бросили → форма) и свои формы FORMS → строка в rolls.js; помощники: ../../roll-fx/forms.js (carry, eta, mid)
//   tests/ui/live-part-имя.test.js  таблица проверок: образец live-part-first.test.js
// Одно имя в двух местах, рисунок взаймы или сцена без проверки: падает tests/ui/live-parts.test.js или проверка самой части.
import * as first from '../holds/first.js';
import * as cantrips from './cantrips.js';
import * as circle1 from './circle1.js';
import * as rogue from './rogue.js';
import * as warlock from './warlock.js';
import * as ranger from './ranger.js';
import * as druid from './druid.js';
import * as surgeA from './surge-a.js';
import * as bard from './bard.js';
import * as surgeB from './surge-b.js';
import * as spells2b from './spells2b.js';
import * as spells2a from './spells2a.js';
import * as spells3a from './spells3a.js';
import * as spells1b from './spells1b.js';
import * as spells3b from './spells3b.js';
import * as spells5b from './spells5b.js';
import * as spells4b from './spells4b.js';
import * as spells2c from './spells2c.js';
import * as spells5a from './spells5a.js';
import * as sorcerer from './sorcerer.js';
import * as meta from './meta.js';
import * as spells4a from './spells4a.js';
import * as cleric from './cleric.js';
import * as barbarian from './barbarian.js';
import * as paladin from './paladin.js';
import * as fighter from './fighter.js';
import * as cleric2 from './cleric2.js';
import * as maneuvers from './maneuvers.js';
import * as monk2 from './monk2.js';
import * as artificer from './artificer.js';
import * as wizard from './wizard.js';
import * as monk from './monk.js';
import * as feats from './feats.js';
import * as spells6a from './spells6a.js';
import * as spells78 from './spells78.js';
import * as spells89 from './spells89.js';
import * as races from './races.js';
import * as races2 from './races2.js';
import * as races3 from './races3.js';
import * as items2 from './items2.js';
import * as spells67 from './spells67.js';

/** @typedef {(S: import('../kit.js').Stage, o: {body: import('../kit.js').Spot, bar: import('../kit.js').Spot, el: HTMLElement, type?: string}) => {ms: number, end: number, step: (g: CanvasRenderingContext2D, t: number, hit: number) => void}} Guard
 *   ms — на сколько раньше раны начать, end — сколько жить после удара; type — вид урона, если он известен; step: t — мс от начала сцены, hit — когда рана ударит */
/** @typedef {{HOLDS?: Record<string, import('../holds/world.js').Scene>, WAYS?: Record<string, [import('../ways.js').Way, number]>, ROWS?: Record<string, import('../surge.js').Row>, GUARDS?: Record<string, Guard>, AFTER?: string[]}} ScenePart */
/** @type {ScenePart[]} */
export const PARTS = [
  first,
  cantrips,
  circle1,
  warlock,
  ranger,
  druid,
  surgeA,
  bard,
  rogue,
  surgeB,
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
  meta,
  spells4a,
  cleric,
  barbarian,
  paladin,
  fighter,
  cleric2,
  maneuvers,
  monk2,
  artificer,
  wizard,
  monk,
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

/** @type {Record<string, import('../holds/world.js').Scene>} */
export const HOLDS = Object.assign({}, ...PARTS.map((p) => p.HOLDS));
/** @type {Record<string, [import('../ways.js').Way, number]>} */
export const PART_WAYS = Object.assign({}, ...PARTS.map((p) => p.WAYS));
/** Исходы волны дикой магии. @type {Record<string, import('../surge.js').Row>} */
export const PART_ROWS = Object.assign({}, ...PARTS.map((p) => p.ROWS));
/** Реакция, что гасит урон (окно «Меня ранили»): сцена у полосы хитов, рана бьёт в неё (../body.js). @type {Record<string, Guard>} */
export const PART_GUARDS = Object.assign({}, ...PARTS.map((p) => p.GUARDS));
/** Заклинания, что бьют кубиками И ещё что-то делают с целью (кислота ест дальше, плеть держит): своя сцена играет, когда окно броска закрылось. */
export const PART_AFTER = new Set(PARTS.flatMap((p) => p.AFTER || []));
