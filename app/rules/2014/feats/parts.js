// Кирпичики для записи черт (тред E8): одинаковые куски пишутся одной строкой.
// На выходе обычные записи формата (engine/format/README.md, Feature).

import { SKILLS, ABILITY_NAMES } from '../../../engine/format/dict.js';
import { weapons } from '../../2014/items/weapons.js';
import { tools } from '../../2014/items/tools.js';

/** Все шесть характеристик. */
export const AB6 = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
/** Интеллект, Мудрость, Харизма — характеристика заклинаний у большинства новых черт. */
export const MENTAL = ['int', 'wis', 'cha'];
/** Все списки классов, у которых есть заклинания 1 круга (выбор «любое заклинание такой-то школы»). */
export const ALL_LISTS = ['artificer', 'bard', 'cleric', 'druid', 'paladin', 'ranger', 'sorcerer', 'warlock', 'wizard'];

/** Полуторная черта: +1 к одной из характеристик. @param {...string} from */
export const half = (...from) => ({ from, n: 1 });

/**
 * Выбор характеристики заклинаний черты («Интеллект, Мудрость или Харизма — выбираете, когда берёте черту»).
 * Подстановка в заклинаниях и формулах: `$<id>.ab`.
 * @param {string} id @param {string[]} [from]
 */
export const abPick = (id, from = MENTAL) => ({
  id, n: 'Характеристика заклинаний',
  from: { opts: from.map((a) => ({ id: `${id}-${a}`, n: /** @type {any} */ (ABILITY_NAMES)[a], data: { ab: a } })) },
});

/**
 * Заклинание черты. Без use — по желанию (заговор или «неограниченно»); use 'long'/'short' — раз за отдых без ячейки
 * (ячейками своего класса его тоже можно накладывать, если они есть).
 * @param {string} id @param {string} ab характеристика или подстановка ('$fey-touched') @param {'long'|'short'} [use]
 * @param {boolean} [slots] по книге его можно накладывать и ячейками героя («Затронутый феями»: You can also cast these spells using spell slots)
 */
export const sp = (id, ab, use, slots) => /** @type {any} */ ({ id, how: 'innate', ab, ...(use ? { use: { n: 1, on: use } } : {}), ...(slots ? { slots: true } : {}) });

/** Заговор, который черта даёт выучить (известен, без ограничений). @param {string} id @param {string} [ab] */
export const cantrip = (id, ab) => /** @type {any} */ ({ id, how: 'known', ...(ab ? { ab } : {}) });

/**
 * Выбор заклинаний черты.
 * @param {string} id @param {string} n @param {any} spells from.spells @param {{count?:number, ab?:string, use?:'long'|'short', slots?:boolean|'cls', ritual?:'only', total?:string, swap?:string}} [o]
 */
export const spellPick = (id, n, spells, o = {}) => /** @type {any} */ ({
  id, n, from: { spells }, ...(o.count && o.count > 1 ? { count: o.count } : {}),
  ...(o.total ? { total: o.total } : {}), ...(o.swap ? { swap: o.swap } : {}), ...(o.ab ? { ab: o.ab } : {}), ...(o.use ? { use: { n: 1, on: o.use } } : {}), ...(o.slots ? { slots: o.slots } : {}), ...(o.ritual ? { ritual: o.ritual } : {}),
});

/** Классы для «Посвящённого в магию», «Ритуального заклинателя», «Снайпера заклинаний»: список и характеристика. */
export const CASTER_CLASSES = [
  ['bard', 'Бард', 'cha'], ['cleric', 'Жрец', 'wis'], ['druid', 'Друид', 'wis'],
  ['sorcerer', 'Чародей', 'cha'], ['warlock', 'Колдун', 'cha'], ['wizard', 'Волшебник', 'int'],
];

/** Компетентность в одном навыке (двойной бонус мастерства): варианты по всем навыкам. @param {string} id */
export const expertise = (id) => ({
  id, n: 'Компетентность в навыке, которым вы владеете',
  from: { opts: Object.entries(SKILLS).map(([k, v]) => ({ id: `${id}-${k}`, n: /** @type {any} */ (v).n ?? v, mods: [{ k: `skill.exp.${k}` }] })) },
});

/** Владение навыком или инструментом на выбор (Одарённый): варианты по всем навыкам и инструментам. @param {string} id @param {number} count */
export const skillOrTool = (id, count) => ({
  id, n: 'Навыки или инструменты на выбор', count,
  from: {
    opts: [
      ...Object.entries(SKILLS).map(([k, v]) => ({ id: `${id}-${k}`, n: /** @type {any} */ (v).n ?? v, mods: [{ k: `skill.prof.${k}` }] })),
      ...tools.map((t) => ({ id: `${id}-${t.id}`, n: t.n, mods: [{ k: `prof.tool.${t.id}` }] })),
    ],
  },
});

/**
 * То же, но вариант зовётся самим навыком или инструментом: выбор, который раньше был «навык», читается и у старых героев (гитъянки).
 * @param {string} id @param {number} count
 */
export const skillOrToolPlain = (id, count) => {
  const c = skillOrTool(id, count);
  return { ...c, from: { opts: c.from.opts.map((o) => ({ ...o, id: o.id.slice(id.length + 1) })) } };
};

/** Владение оружием на выбор (Мастер оружия): все простые и воинские, кроме огнестрельного. @param {string} id @param {number} count @param {string[]} [cats] */
export const weaponPick = (id, count, cats = ['simple', 'martial']) => ({
  id, n: 'Оружие на выбор', count,
  from: { opts: weapons.filter((w) => w.weapon && cats.includes(w.weapon.cat)).map((w) => ({ id: `${id}-${w.id}`, n: w.n, mods: [{ k: `prof.weapon.${w.id}` }] })) },
});

/**
 * Умение с числом применений, равным бонусу мастерства, восстанавливается после продолжительного отдыха.
 * @param {string} id @param {string} cost @param {any} [more]
 */
export const pbUses = (id, cost, more = {}) => ({ id, cost, use: { n: 'pb', on: 'long' }, ...more });

/**
 * Требование «умение „Использование заклинаний“ или „Магия договора“» (spellcasting or pact magic feature): заклинания от расы
 * не в счёт. Не путать с { cast: true } — «способность накладывать хотя бы одно заклинание» (Боевой заклинатель).
 */
export const SPELL_FEATURE = ['artificer', 'bard', 'cleric', 'druid', 'paladin', 'ranger', 'sorcerer', 'wizard', 'ek', 'at'].map((x) => `spellcasting-${x}`).concat('pact-magic');
