// Советы для создания героя: «Быстрое создание» из описания класса в «Книге игрока» 2014.
// Это совет, а не правило: экран ставит его готовым ответом, игрок меняет что угодно.
// ab — характеристики по важности (первые две — из книги, остальные — порядок по смыслу класса).
// bg — предыстория из книги (если такой ещё нет в правилах, совет молчит).
// spells — заговоры и заклинания 1 круга из книги.
// Сверено в E7 (2026-12-05) с английским оригиналом «Книги игрока» 2014, стр. 101, дословно: tests/create/book-heroes.test.js (Б0).

// prep — совет на первый день готовящим классам (жрец, друид, волшебник, изобретатель, паладин): НЕ из книги, наш совет
// по пользе новичку (лечение, защита, урон, контроль), по порядку важности; лишнее отрезается по лимиту, недостающее
// добирается из списка класса (у волшебника — из его книги).
/** @type {Record<string, {ab?: string[], bg?: string, spells?: string[], skills?: string[], prep?: string[]}>} */
export const quick = {
  sorcerer: {
    ab: ['cha', 'con', 'dex', 'wis', 'int', 'str'],
    bg: 'hermit',
    spells: ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp', 'shield', 'magic-missile'],
  },
  cleric: { prep: ['healing-word', 'bless', 'guiding-bolt', 'cure-wounds', 'shield-of-faith', 'sanctuary', 'command', 'detect-magic'] },
  druid: { prep: ['healing-word', 'entangle', 'faerie-fire', 'thunderwave', 'goodberry', 'cure-wounds', 'absorb-elements', 'detect-magic', 'longstrider'] },
  // волшебник: «Быстрое создание» PHB 2014 — Интеллект главный, затем Телосложение; предыстория мудрец; заговоры Волшебная рука, Свет, Луч холода; в книге Огненные ладони,
  // Очарование личности, Падение пёрышком, Доспехи мага, Волшебная стрела, Усыпление
  wizard: {
    ab: ['int', 'con', 'dex', 'wis', 'cha', 'str'],
    bg: 'sage',
    spells: ['mage-hand', 'light', 'ray-of-frost', 'burning-hands', 'charm-person', 'feather-fall', 'mage-armor', 'magic-missile', 'sleep'],
    prep: ['shield', 'magic-missile', 'mage-armor', 'sleep', 'thunderwave', 'burning-hands', 'find-familiar', 'absorb-elements', 'detect-magic', 'feather-fall', 'grease', 'identify'] },
  artificer: { prep: ['cure-wounds', 'faerie-fire', 'grease', 'absorb-elements', 'sanctuary', 'feather-fall', 'detect-magic', 'identify', 'longstrider'] },
  paladin: { prep: ['bless', 'cure-wounds', 'shield-of-faith', 'command', 'detect-magic'] },
};
