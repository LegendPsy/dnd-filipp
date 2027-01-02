// @ts-check
// СУЩЕСТВА 2024 ГОДА, которых призывают. Год существа отдельно не выбирают: оно приходит вместе с заклинанием или умением, которое его
// призвало. Поэтому записи двух видов (собирает rules/table.js):
//   id: {…запись}            существо новое: целиком, как в rules/2014/creatures; есть в наборе всегда, зовёт его только своё заклинание
//   id: {by, edit: (r) => …} существо есть и в 2014, а в 2024 оно другое: правка действует, когда by (например 'spell:spiritual-weapon')
//                            стол берёт из 2024
// Числа от ячейки: slot — круг ячейки, spell.atk и spell.dc — атака и Сл заклинаний героя.
import { edit } from './spells/edit.js';

/** Мультиатака: ударов — половина круга ячейки, вниз. @param {string} id @param {string} a */
const HALF = (id, a) => ({ id, n: 'Мультиатака', cost: 'action', multi: [{ a, n: 'floor(slot / 2)' }], note: 'ударов столько, сколько половина круга ячейки' });

/** Иномирный скакун (Книга игрока 2024, с. 273): вид решает, чем он бьёт и что умеет раз в долгий отдых. @param {'celestial'|'fey'|'fiend'} v */
function steed(v) {
  const id = `otherworldly-steed-${v}`;
  const n = { celestial: 'небожитель', fey: 'фея', fiend: 'исчадие' }[v];
  /** Раз до долгого отдыха. */
  const use = { n: 1, on: 'long' };
  const own = {
    celestial: { id: `${id}-touch`, n: 'Исцеляющее касание', cost: 'bonus', use, heal: '2d8 + slot', note: 'одно существо в 5 футах от скакуна' },
    fey: { id: `${id}-step`, n: 'Шаг феи', cost: 'bonus', use, note: 'скакун вместе с всадником переносится на свободное место в 60 футах; место выбираете вы' },
    fiend: { id: `${id}-glare`, n: 'Злобный взгляд', cost: 'bonus', use, range: 60, save: { ab: 'wis', dc: 'spell' }, cond: [{ id: 'frightened' }], note: 'одно существо, которое скакун видит; испуг держится до конца вашего следующего хода' },
  }[v];
  return {
    id, n: `Иномирный скакун (${n})`, en: `Otherworldly Steed (${v[0].toUpperCase() + v.slice(1)})`, book: 'phb', page: 273, size: 'large', type: v, align: 'n',
    ac: '10 + slot', hp: '5 + 10 * slot', hd: '(slot)d10', speed: { walk: 60, fly: 'step(slot, 2:0, 4:60)' },
    ab: { str: 18, dex: 12, con: 14, int: 6, wis: 12, cha: 8 }, senses: { pp: 11 }, cr: null, pb: 'pb',
    traits: [{ id: `${id}-bond`, n: 'Связь жизни', note: 'заклинание 1 круга и выше лечит вас — скакун в 5 футах от вас лечится на столько же' }],
    actions: [{ id: `${id}-slam`, n: 'Иномирный удар', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d8 + slot', t: { celestial: 'rad', fey: 'psy', fiend: 'necro' }[v] }] }],
    bonus: [own],
    note: 'ходит в вашу очередь; верхом вы управляете им сами; вы недееспособны — он ходит сразу после вас и защищает вас; мысленно говорит только с вами, в пределах мили; летает с ячейкой 4 круга и выше',
  };
}

/** Боевой фамильяр (Arcana Unleashed, с. 36): облик выбирают при накладывании. @param {'brute'|'flyer'|'stalker'} v */
function battle(v) {
  const id = `battle-familiar-${v}`;
  const n = { brute: 'Громила', flyer: 'Летун', stalker: 'Охотник' }[v];
  return {
    id, n: `Боевой фамильяр (${n})`, en: `Battle Familiar (${v[0].toUpperCase() + v.slice(1)})`, book: 'au', page: 36, size: 'medium', type: 'celestial', align: 'n',
    ac: v === 'brute' ? '13 + slot' : '11 + slot', hp: `${v === 'brute' ? 30 : 20} + 5 * (slot - 2)`,
    speed: { walk: 40, ...(v === 'flyer' ? { fly: 30, hover: true } : {}), swim: 30 },
    ab: { str: 16, dex: 16, con: 12, int: 8, wis: 13, cha: 10 }, cimm: ['charmed', 'frightened'], senses: { darkvision: 60, pp: 11 }, cr: null, pb: 'pb',
    traits: [
      { id: `${id}-talented`, n: 'Одарённый', prop: { every: 'floor(slot / 2)' }, note: 'к каждой проверке и спасброску — половина круга ячейки' },
      ...(v === 'flyer' ? [{ id: `${id}-flyby`, n: 'Пролёт', note: 'улетая от врага, не даёт ему внеочередной атаки' }] : []),
    ],
    actions: [
      HALF(`${id}-multi`, `${id}-rend`),
      { id: `${id}-rend`, n: 'Раздирание', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d8 + 3 + slot', t: 'force' }] },
      ...(v === 'stalker' ? [{ id: `${id}-prowl`, n: 'Крадущийся шаг', cost: 'action', note: 'проходит до половины скорости, не давая внеочередных атак, и потом может Спрятаться; им можно заменить один удар Мультиатаки' }] : []),
    ],
    note: 'ходит сам, по своей инициативе; понимает языки, которые знаете вы',
  };
}

/** Гигантское насекомое (Книга игрока 2024, с. 279): вид выбирают при накладывании. @param {'centipede'|'spider'|'wasp'} v */
function insect(v) {
  const id = `giant-insect-${v}`;
  const n = { centipede: 'сороконожка', spider: 'паук', wasp: 'оса' }[v];
  const jab = `${id}-jab`, bolt = `${id}-web`;
  return {
    id, n: `Гигантское насекомое (${n})`, en: `Giant Insect (${v[0].toUpperCase() + v.slice(1)})`, book: 'phb', page: 279, size: 'large', type: 'beast', align: 'none',
    ac: '11 + slot', hp: '30 + 10 * (slot - 4)', speed: { walk: 40, climb: 40, ...(v === 'wasp' ? { fly: 40 } : {}) },
    ab: { str: 17, dex: 13, con: 15, int: 4, wis: 14, cha: 3 }, senses: { darkvision: 60, pp: 12 }, cr: null, pb: 'pb',
    traits: [{ id: `${id}-climb`, n: 'Паучье лазание', note: 'ползёт по любой поверхности, и по потолку, без проверок' }],
    actions: [
      HALF(`${id}-multi`, jab),
      { id: jab, n: 'Ядовитый укол', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 10, dmg: [{ d: '1d6 + 3 + slot', t: 'pierce' }, { d: '1d4', t: 'poi' }] },
      ...(v === 'spider' ? [{ id: bolt, n: 'Выстрел паутиной', cost: 'action', atk: 'ranged-weapon', hit: 'spell.atk', range: 60, dmg: [{ d: '1d10 + 3 + slot', t: 'blunt' }], note: 'скорость цели 0 до начала следующего хода паука; выстрелом можно заменить любой укол Мультиатаки' }] : []),
    ],
    ...(v === 'centipede' ? { bonus: [{ id: `${id}-spew`, n: 'Плевок ядом', cost: 'bonus', range: 10, save: { ab: 'con', dc: 'spell' }, cond: [{ id: 'poisoned', dur: '1 round' }], note: 'одно существо в 10 футах, которое сороконожка видит; отравлено до начала её следующего хода' }] } : {}),
    note: 'ходит сразу после вас и слушается без затрат; без приказа только Уклоняется',
  };
}

/** @type {Record<string, any>} */
export const creatures = {
  ...Object.fromEntries(/** @type {const} */ (['celestial', 'fey', 'fiend']).map((v) => [`otherworldly-steed-${v}`, steed(v)])),
  ...Object.fromEntries(/** @type {const} */ (['brute', 'flyer', 'stalker']).map((v) => [`battle-familiar-${v}`, battle(v)])),
  // Слуга-гомункул заклинания (Eberron: Forge of the Artificer, с. 21); гомункул из вливания «Котла Таши» — другое существо
  'homunculus-of-gem': {
    id: 'homunculus-of-gem', n: 'Слуга-гомункул', en: 'Homunculus Servant', book: 'efa', page: 21, size: 'tiny', type: 'construct', align: 'n',
    ac: 13, hp: '5 + 5 * slot', hd: '(slot)d4', speed: { walk: 20, fly: 30 }, ab: { str: 4, dex: 15, con: 12, int: 10, wis: 10, cha: 7 },
    imm: ['poi'], cimm: ['exhaustion', 'poisoned'], senses: { darkvision: 60, pp: 10 }, cr: null, pb: 'pb',
    traits: [
      { id: 'homunculus-of-gem-evasion', n: 'Увёртливость', note: 'спасбросок Ловкости на половину урона: успех — без урона, провал — половина; недееспособному не помогает' },
      { id: 'homunculus-of-gem-bond', n: 'Магическая связь', prop: { every: 'slot' }, note: 'к каждой проверке и спасброску — круг ячейки' },
    ],
    actions: [
      { id: 'homunculus-of-gem-strike', n: 'Удар силой вблизи', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d6 + slot', t: 'force' }] },
      { id: 'homunculus-of-gem-bolt', n: 'Удар силой издали', cost: 'action', atk: 'ranged-weapon', hit: 'spell.atk', range: 30, dmg: [{ d: '1d6 + slot', t: 'force' }] },
    ],
    reactions: [{ id: 'homunculus-of-gem-channel', n: 'Проводник магии', cost: 'reaction', when: 'cast', note: 'касается цели вместо вас: ваше заклинание с дальностью «касание», если гомункул в 120 футах от вас' }],
    note: 'ходит сразу после вас и слушается без затрат; без приказа только Уклоняется; мысленно говорит только с вами, в пределах мили',
  },
  // урон растёт с каждым кругом ячейки, а не через один
  'spiritual-weapon': {
    by: 'spell:spiritual-weapon',
    edit: (/** @type {any} */ r) => edit(r, { page: 319, actions: [{ ...r.actions[0], dmg: [{ d: '(slot - 1)d8 + spell.mod', t: 'force' }] }] }),
  },
  // ——— круги 3–5 ———
  ...Object.fromEntries(/** @type {const} */ (['centipede', 'spider', 'wasp']).map((v) => [`giant-insect-${v}`, insect(v)])),
  // дух аберрации вошёл в Книгу игрока: два облика прежние, вместо звёздного порождения щупальцеликий с теми же числами
  'aberrant-spirit-eyes': { by: 'spell:summon-aberration', edit: (/** @type {any} */ r) => edit(r, { book: 'phb', page: 322 }) },
  'aberrant-spirit-leaper': { by: 'spell:summon-aberration', edit: (/** @type {any} */ r) => edit(r, { book: 'phb', page: 322 }) },
  'aberrant-spirit-starborn': { by: 'spell:summon-aberration', edit: (/** @type {any} */ r) => edit(r, { book: 'phb', page: 322, n: 'Дух аберрации (щупальцеликий)', en: 'Aberrant Spirit (Mind Flayer)' }) },
  // пёс кусает со спасброском, а не атакой, и ходит за вашим приказом
  'faithful-hound': {
    by: 'spell:mordenkainens-faithful-hound',
    edit: (/** @type {any} */ r) => edit(r, {
      page: 300,
      traits: [{ ...r.traits[0], note: 'видите его только вы; громко лает, когда существо Маленького размера или больше подходит на 30 футов, не сказав пароль; невидимое и иллюзии видит как есть; исчезает, если вы дальше 300 футов' }],
      actions: [
        { id: 'faithful-hound-bite', n: 'Укус', cost: 'auto', save: { ab: 'dex', dc: 'spell' }, dmg: [{ d: '4d8', t: 'force' }], note: 'в начале вашего хода: один враг в 5 футах от пса; успех — урона нет' },
        { id: 'faithful-hound-move', n: 'Сдвинуть пса', cost: 'action', note: 'вашим действием, до 30 футов' },
      ],
    }),
  },
};
