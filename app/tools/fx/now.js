// ЧТО УЖЕ НАРИСОВАНО. Ответ берётся из самого кода эффектов, а не из записей о нём: влили новый рисунок — строка списка
// сама становится «свой», убрали — сама вернётся в работу.
import './stub.js';
import { existsSync } from 'node:fs';
import { BOOK, lineOf } from '../../engine/ui/roll-fx/book.js';
import { strikeOf, giftOf } from '../../engine/ui/roll-fx/change.js';
import { EFFECTS } from '../../engine/ui/live/index.js';
import { OWN } from '../../engine/ui/live/panel-own.js';
import { PART_GUARDS, PART_ROWS, PART_WAYS } from '../../engine/ui/live/parts/index.js';
import { DODGE } from '../../engine/ui/live/parts/rogue-hurt.js';
import { learnKin } from '../../engine/ui/live/item-kin.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { PART_DEED, PART_GIFTS, PART_GROW, PART_LESS, PART_META, PART_REDO } from '../../engine/ui/live/parts/rolls.js';

/** Свои сцены заклинаний с концентрацией (live/holds), когда они есть. */
const HOLDS = new URL('../../engine/ui/live/holds/index.js', import.meta.url);
/** @type {string[]} */
const scenes = existsSync(HOLDS) ? (await import(HOLDS.href)).SCENES || [] : [];

/** @typedef {'own'|'common'|'none'} Now свой рисунок, общий на всех, ничего */

// у вещей рисунок один на род дела: какой вещи какой, видно из правил
learnKin(makeRules(rules2014()));

/** Имена всех эффектов листа. */
export const LIVE = new Set(EFFECTS.map((e) => e.id));
const base = (/** @type {string} */ id) => id.replace(/-(2022|2024)$/, '');
/** Умения и заклинания, у которых есть свой отклик плитки. Рисунок, взятый взаймы у другого дела (крылья с рисунком
 * «Полёта»), своим не считается: «это именно мой способ получить тот же самый эффект» (Алексей 2026-12-26). */
export const TILE = new Set();
{
  /** @type {Map<any, string>} */ const first = new Map();
  for (const [id, f] of Object.entries(OWN)) {
    if (id === 'any') continue;
    const who = first.get(f);
    if (!who) first.set(f, base(id));
    if (!who || who === base(id)) TILE.add(id);
  }
}
export const HOLD = new Set(scenes);

/** Умения, которые узнаёт по имени эффект листа: полёт, ярость, эликсир… Имя → эффект. @type {[RegExp, string][]} */
const BY_ACT = [
  [/^(points-to-slot|slot-to-points)$/, 'window'], // играет в окне обмена, под пальцем (tabs/swap-board.js)
  [/^portent$/, 'fate.yours'], [/^strength-of-the-grave$/, 'body.grave'], [/^relentless-rage$/, 'body.relentless'], [/^relentless-endurance$/, 'body.endurance'], [/^mastery-of-death$/, 'body.mastery'], [/^ancestral-protectors$/, 'kin.guard'], [/^lunar-empowerment-light$/, 'fate.light'], [/^cosmic-omen/, 'fate.sign'], [/^arcane-armor$/, 'suit.on'], [/^arcane-ward$/, 'magic.ward'],
  [/^(stone|hill|cloud|storm|frost)-rune$/, 'rune.wake'], [/^elixir-(swiftness|resilience|boldness|flight|transformation)$/, 'potion.drink'], [/^experimental-elixir-slot$/, 'potion.brew'],
  [/^infuse-(?!item$)/, 'maker.infuse'], [/^eldritch-cannon$/, 'gun.on'], [/^barb-surge-[24567]$/, 'wild.surge'], [/^mantle-of-whispers-capture$/, 'shade.catch'], [/^mantle-of-whispers$/, 'shade.wear'],
  [/^(dodge|dash|disengage|help|ready|cover-half|cover-three)$/, 'basic'],
];
/** @param {string} id */
export const liveOf = (id) => BY_ACT.find(([re]) => re.test(id))?.[1] || '';

/** Нажали плитку: применил, действует. @param {string[]} ids @returns {Now} */
export const tileNow = (ids) => (ids.some((i) => TILE.has(i) || TILE.has(base(i)) || PART_DEED.includes(i) || liveOf(i)) ? 'own' : 'common');
/** Держу. @param {string[]} ids @returns {Now} */
export const holdNow = (ids) => (ids.some((i) => HOLD.has(i) || TILE.has(i) || TILE.has(base(i))) ? 'own' : 'common');
/** Бросок урона или лечения. @param {string[]} ids @returns {Now} */
export const rollNow = (ids) => {
  // урон числом, без своей кости (Касание смерти): рисунок прилетает к лежащему кубику
  if (ids.some((i) => BOOK[i] || BOOK[base(i)] || PART_GIFTS[i])) return 'own';
  // остальным рисунок собирается по виду урона и области: у огня огонь, но форма общая
  return 'common';
};
/** Метамагия, которая живёт только на кубиках: у «Преобразованного» свой рисунок в полёте, «Усиленное» перебрасывает лёгшие. @param {string} id */
const metaRoll = (id) => !!PART_META[id] || !!PART_WAYS[`mm-${id}`] || /^mm-/.test(id || '') && (!!PART_META[id.slice(3)] || strikeOf(id.slice(3)) !== 'flick');
/** Меняет то, что уже наложено или брошено: свой рисунок на плитке или на самом кубике. @param {string} id @param {string[]} ids @returns {Now} */
export const alterNow = (id, ids) => (tileNow(ids) === 'own' || PART_REDO[id] || PART_GIFTS[id] || metaRoll(id) ? 'own' : 'none');
/** Своя сцена прибавки, прилетает к лежащему кубику. @param {string} id */
export const giftNow = (id) => !!PART_GIFTS[id];
/** Переброс и прибавка. @param {string} id @param {'re'|'add'} how @returns {Now} */
export const changeNow = (id, how) => {
  // не переброс, а новая атака: у неё своя сцена на плитке
  // эликсир за ячейку: таблицу не бросают, варят нужный, сцена на полке
  if (PART_GIFTS[id] || liveOf(id) === 'potion.brew' || (how === 're' && (PART_WAYS[id] || PART_DEED.includes(id)))) return 'own';
  if (how === 're') return !PART_REDO[id] && strikeOf(id) === 'flick' ? 'common' : 'own';
  // своя кость со своим рисунком: чужой к20 выбивают вашим (Везунчик)
  if (PART_GROW[id] || BOOK[id]) return 'own';
  const g = giftOf(id);
  return g.ramp === 'gold' && g.way === 'light' ? 'common' : 'own';
};
/** Урон меньше: сцена у полосы хитов (у уклонения она одна на всех, parts/rogue-hurt.js) или вокруг самих кубиков. @param {string} id @returns {Now} */
export const lessNow = (id) => (PART_GUARDS[id] || PART_WAYS[id] || PART_LESS.includes(id) || DODGE.test(id || '') || liveOf(id || '') ? 'own' : 'none');
/** Строка таблицы волны: герой меняется своей сценой (live/surge.js). @param {string} id @returns {Now | ''} */
export const waveNow = (id) => (PART_ROWS[id] ? 'own' : '');
/** Какая форма у броска существа или оружия. @param {string} id @param {string} name @param {string} t @param {any} rules */
export const formOf = (id, name, t, rules) => lineOf({ of: id, tags: [t], kind: 'dmg' }, rules, name).form;
