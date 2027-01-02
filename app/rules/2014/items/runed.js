// Вещи, на которые перенесли руну великанов («Гром бурного великана», стр. 234–236): из каждой рунной вещи «Перенести магию» делает новую.
// Раньше рунная вещь просто исчезала (находка ОЩ-185). Кнопка «Перенести магию» (check-adv.js, gift) спрашивает, во что легла руна, и кладёт вещь отсюда.
// Написаны сразу целиком: слои fix.js и check-*.js их не касаются. Тексты: texts/ru/items/late.js.

const SHORT = { n: 1, on: ['short', 'long'] };

/** @param {string} id @param {string} n @param {string} en @param {number} page @param {string} rarity @param {boolean} attune @param {any} own */
const runed = (id, n, en, page, rarity, attune, own) => ({ id, n, en, book: 'skt', page, magic: { rarity, ...(attune ? { attune: true } : {}) }, ...own });
const WEAR = { cat: 'wondrous', when: 'worn' };
const ARMOR = { cat: 'armor', base: { cat: 'armor' }, when: 'worn' };
const SHIELD = { cat: 'shield', base: { cat: 'shield', of: ['shield'] }, when: 'worn' };
const WEAPON = { cat: 'weapon', base: { cat: 'weapon' }, when: 'held' };

/** Двуручное рукопашное: руна Скёльд ложится только на такое (стр. 234). */
const TWO_HANDED = ['double-bladed-scimitar', 'glaive', 'greataxe', 'greatclub', 'greatsword', 'halberd', 'hoopak', 'maul', 'pike'];

/** Сапоги и плащ ветра: одно и то же. @param {string} id */
const wind = (id) => ({
  ...WEAR,
  acts: [
    { id: `${id}-fly`, n: 'Ходьба по ветру', cost: 'free', if: 'turn:own', note: 'до 20 футов движения этого хода вы пролетаете. Кончили полёт не на опоре — падаете' },
    { id: `${id}-cast-feather-fall`, cost: 'reaction', spell: 'feather-fall', when: 'fall', use: SHORT },
  ],
});

/** @type {any[]} */
export const runedItems = [
  runed('ise-rune-cloak', 'Плащ с руной Иса', 'Cloak of the Ise Rune', 236, 'rare', true, { ...WEAR, mods: [{ k: 'res.fire' }, { k: 'adv.skill-stealth', if: 'terrain:snow' }] }),
  runed('ise-rune-boots', 'Сапоги с руной Иса', 'Boots of the Ise Rune', 236, 'rare', true, { ...WEAR }),
  runed('ild-rune-weapon', 'Оружие с руной Ильд', 'Weapon of the Ild Rune', 235, 'uncommon', false, { ...WEAPON, mods: [{ k: 'dmg.dice.weapon', v: '1d6', t: 'fire' }] }),
  runed('ild-rune-armor', 'Доспех с руной Ильд', 'Armor of the Ild Rune', 235, 'rare', true, { ...ARMOR, mods: [{ k: 'res.cold' }] }),
  runed('stein-rune-shield', 'Щит с руной Стейн', 'Shield of the Stein Rune', 235, 'rare', true, { ...SHIELD, mods: [{ k: 'res.all', if: 'vs:ranged' }] }),
  runed('stein-rune-boots', 'Сапоги с руной Стейн', 'Boots of the Stein Rune', 235, 'uncommon', true, {
    ...WEAR, mods: [{ k: 'adv.save-str' }],
    acts: [{ id: 'stein-rune-boots-stand', n: 'Устоять на ногах', cost: 'reaction', when: 'pushed', note: 'вас сбивают с ног: вы не падаете ничком' }],
  }),
  runed('vind-rune-armor', 'Доспех с руной Винд', 'Armor of the Vind Rune', 235, 'uncommon', true, { ...ARMOR, mods: [{ k: 'speed.walk.add', v: 5 }, { k: 'stealth.armor' }] }),
  runed('vind-rune-boots', 'Сапоги с руной Винд', 'Boots of the Vind Rune', 235, 'rare', true, wind('vind-rune-boots')),
  runed('vind-rune-cloak', 'Плащ с руной Винд', 'Cloak of the Vind Rune', 235, 'rare', true, wind('vind-rune-cloak')),
  runed('skold-rune-shield', 'Щит с руной Скёльд', 'Shield of the Skold Rune', 234, 'rare', true, {
    ...SHIELD, mods: [{ k: 'ac', v: 1 }],
    acts: [{ id: 'skold-rune-shield-hold', n: 'Щитовой оберег', cost: 'auto', when: 'zero', use: { n: 1, on: 'long' }, hook: 'relentless', note: 'урон опустил бы вас до 0 хитов: остаётся 1' }],
  }),
  runed('skold-rune-weapon', 'Оружие с руной Скёльд', 'Weapon of the Skold Rune', 234, 'uncommon', false, { ...WEAPON, base: { cat: 'weapon', of: TWO_HANDED }, mods: [{ k: 'ac', v: 1 }] }),
  runed('uven-rune-weapon', 'Оружие с руной Увен', 'Weapon of the Uven Rune', 236, 'rare', true, {
    ...WEAPON, mods: [{ k: 'atk.weapon', v: 1 }, { k: 'dmg.weapon', v: 1 }, { k: 'atk.weapon', v: 2, if: 'with:uven-rune-weapon & target:rune-foe' }],
    acts: [{ id: 'uven-rune-weapon-foe', n: 'Враг руны', cost: 'free', when: 'my-hit', if: 'with:uven-rune-weapon & target:rune-foe', dmg: [{ d: '2', t: 'weapon' }], note: 'попали по существу того вида, который вы выбрали, перенося руну: бонус +3 вместо +1' }],
  }),
];

/** Во что ложится руна каждой вещи: кнопка «Перенести магию». @type {Record<string, string[]>} */
export const RUNE_TO = {
  'shard-of-the-ise-rune': ['ise-rune-cloak', 'ise-rune-boots'],
  'opal-of-the-ild-rune': ['ild-rune-weapon', 'ild-rune-armor'],
  'orb-of-the-stein-rune': ['stein-rune-shield', 'stein-rune-boots'],
  'pennant-of-the-vind-rune': ['vind-rune-armor', 'vind-rune-boots', 'vind-rune-cloak'],
  'ingot-of-the-skold-rune': ['skold-rune-shield', 'skold-rune-weapon'],
  'shield-of-the-uven-rune': ['uven-rune-weapon'],
};
