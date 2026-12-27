// Советы для создания героя: «Быстрое создание» из описания класса в «Книге игрока» 2014 (изобретатель — «Котёл Таши»).
// Это совет, а не правило: экран ставит его готовым ответом, игрок меняет что угодно.
// ab — характеристики по важности: первая (у большинства и вторая) из книги, остальные — порядок по смыслу класса.
//   Где книга даёт выбор, стоит то, что проще новичку: воин и паладин в кольчуге (она просит Силу 13), плут-шарлатан с
//   Харизмой, жрец с Телосложением и Силой 13 (кольчуга доменов с тяжёлыми доспехами).
// bg — предыстория из книги (если в мире героя её нет, совет молчит).
// spells — заговоры и заклинания 1 круга из книги.
// more — НЕ из книги, наш совет: запас, если заговор уже дала раса или домен, и заговоры жреца, друида и изобретателя, которым
//   книга их не называет. Берётся по порядку, после spells.
// skills — навыки, которые советуем раньше остальных (остальные — по важности характеристик); из них же компетентность.
// Сверено с английским оригиналом: чародей 2026-12-05, остальные 12 классов 2026-12-27 (tests/create/quick.test.js).

// prep — совет на первый день готовящим классам (жрец, друид, волшебник, изобретатель, паладин): НЕ из книги, наш совет
// по пользе новичку (лечение, защита, урон, контроль), по порядку важности; лишнее отрезается по лимиту, недостающее
// добирается из списка класса (у волшебника — из его книги).
/** @type {Record<string, {ab?: string[], bg?: string, spells?: string[], more?: string[], skills?: string[], prep?: string[]}>} */
export const quick = {
  sorcerer: {
    ab: ['cha', 'con', 'dex', 'wis', 'int', 'str'],
    bg: 'hermit',
    spells: ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp', 'shield', 'magic-missile'],
    more: ['fire-bolt', 'mage-hand', 'mage-armor', 'sleep'],
  },
  barbarian: { ab: ['str', 'con', 'dex', 'wis', 'cha', 'int'], bg: 'outlander', skills: ['athletics', 'perception'] },
  bard: {
    ab: ['cha', 'dex', 'con', 'wis', 'int', 'str'],
    bg: 'entertainer',
    spells: ['dancing-lights', 'vicious-mockery', 'charm-person', 'detect-magic', 'healing-word', 'thunderwave'],
    more: ['light', 'mage-hand', 'faerie-fire', 'sleep'],
  },
  fighter: { ab: ['str', 'con', 'dex', 'wis', 'cha', 'int'], bg: 'soldier' },
  monk: { ab: ['dex', 'wis', 'con', 'str', 'int', 'cha'], bg: 'hermit' },
  ranger: { ab: ['dex', 'wis', 'con', 'str', 'int', 'cha'], bg: 'outlander', skills: ['perception', 'stealth', 'survival'] },
  rogue: { ab: ['dex', 'cha', 'con', 'wis', 'int', 'str'], bg: 'charlatan', skills: ['stealth', 'perception', 'acrobatics', 'sleight'] },
  warlock: {
    ab: ['cha', 'con', 'dex', 'wis', 'int', 'str'],
    bg: 'charlatan',
    spells: ['eldritch-blast', 'chill-touch', 'charm-person', 'witch-bolt'],
    more: ['mage-hand', 'prestidigitation', 'hex', 'armor-of-agathys'],
  },
  cleric: {
    ab: ['wis', 'con', 'str', 'dex', 'cha', 'int'],
    bg: 'acolyte',
    more: ['sacred-flame', 'guidance', 'light', 'thaumaturgy', 'spare-the-dying', 'resistance'],
    prep: ['healing-word', 'bless', 'guiding-bolt', 'cure-wounds', 'shield-of-faith', 'sanctuary', 'command', 'detect-magic'],
  },
  druid: {
    ab: ['wis', 'con', 'dex', 'int', 'cha', 'str'],
    bg: 'hermit',
    more: ['produce-flame', 'guidance', 'shillelagh', 'druidcraft', 'resistance'],
    prep: ['healing-word', 'entangle', 'faerie-fire', 'thunderwave', 'goodberry', 'cure-wounds', 'absorb-elements', 'detect-magic', 'longstrider'],
  },
  // волшебник: «Быстрое создание» PHB 2014 — Интеллект главный, затем Телосложение; предыстория мудрец; заговоры Волшебная рука, Свет, Луч холода; в книге Огненные ладони,
  // Очарование личности, Падение пёрышком, Доспехи мага, Волшебная стрела, Усыпление
  wizard: {
    ab: ['int', 'con', 'dex', 'wis', 'cha', 'str'],
    bg: 'sage',
    spells: ['mage-hand', 'light', 'ray-of-frost', 'burning-hands', 'charm-person', 'feather-fall', 'mage-armor', 'magic-missile', 'sleep'],
    more: ['fire-bolt', 'prestidigitation', 'shield', 'detect-magic'],
    prep: ['shield', 'magic-missile', 'mage-armor', 'sleep', 'thunderwave', 'burning-hands', 'find-familiar', 'absorb-elements', 'detect-magic', 'feather-fall', 'grease', 'identify'] },
  artificer: {
    ab: ['int', 'con', 'dex', 'wis', 'cha', 'str'],
    bg: 'guild-artisan',
    more: ['fire-bolt', 'mending', 'guidance', 'mage-hand', 'light'],
    prep: ['cure-wounds', 'faerie-fire', 'grease', 'absorb-elements', 'sanctuary', 'feather-fall', 'detect-magic', 'identify', 'longstrider'],
  },
  paladin: {
    ab: ['str', 'cha', 'con', 'wis', 'dex', 'int'],
    bg: 'noble',
    prep: ['bless', 'cure-wounds', 'shield-of-faith', 'command', 'detect-magic'],
  },
};
