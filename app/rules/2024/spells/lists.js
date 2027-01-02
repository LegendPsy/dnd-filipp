// @ts-check
// ЧЬИ ЗАКЛИНАНИЯ по книгам 2024 года: только те, у кого список классов не такой, как в 2014. Сами заклинания могли и не измениться
// («Подмога» играется так же, но её теперь готовят друид, бард и следопыт), поэтому списки лежат отдельно от записей.
// Источник: строка под именем заклинания в открытых правилах (app/srd/5.2.1/spells.md), чего там нет, Книга игрока 2024, гл. 7;
// список изобретателя — его книга 2025 года. Необязательных добавок (Spell.listsOpt) у этих заклинаний в 2024 году нет:
// они вошли в сами списки. Действует: основа 2024, класс 2024 года или само заклинание 2024 года (lists24 в rules/table.js).
// У новых заклинаний список стоит в самой записи.

/** @type {Record<string, string[]>} */
export const LISTS = {
  // заговоры
  mending: ['bard', 'cleric', 'druid', 'sorcerer', 'wizard'],
  message: ['artificer', 'bard', 'druid', 'sorcerer', 'wizard'],
  'true-strike': ['artificer', 'bard', 'sorcerer', 'warlock', 'wizard'],
  'spare-the-dying': ['artificer', 'cleric', 'druid'],
  // 1 круг
  bane: ['bard', 'cleric', 'warlock'],
  'color-spray': ['bard', 'sorcerer', 'wizard'],
  'detect-magic': ['artificer', 'bard', 'cleric', 'druid', 'paladin', 'ranger', 'sorcerer', 'warlock', 'wizard'],
  grease: ['artificer', 'sorcerer', 'wizard'],
  'protection-from-evil-and-good': ['cleric', 'druid', 'paladin', 'warlock', 'wizard'],
  entangle: ['druid', 'ranger'],
  'searing-smite': ['paladin'],
  'speak-with-animals': ['bard', 'druid', 'ranger', 'warlock'],
  command: ['bard', 'cleric', 'paladin'],
  'tashas-hideous-laughter': ['bard', 'warlock', 'wizard'],
  // 2 круг
  aid: ['artificer', 'bard', 'cleric', 'druid', 'paladin', 'ranger'],
  'dragons-breath': ['artificer', 'sorcerer', 'wizard'],
  'enhance-ability': ['artificer', 'bard', 'cleric', 'druid', 'ranger', 'sorcerer', 'wizard'],
  'enlarge-reduce': ['artificer', 'bard', 'druid', 'sorcerer', 'wizard'],
  'flame-blade': ['druid', 'sorcerer'],
  'flaming-sphere': ['druid', 'sorcerer', 'wizard'],
  'gust-of-wind': ['druid', 'ranger', 'sorcerer', 'wizard'],
  'magic-weapon': ['artificer', 'paladin', 'ranger', 'sorcerer', 'wizard'],
  'mirror-image': ['bard', 'sorcerer', 'warlock', 'wizard'],
  shatter: ['bard', 'sorcerer', 'wizard'],
  augury: ['cleric', 'druid', 'wizard'],
  'continual-flame': ['artificer', 'cleric', 'druid', 'wizard'],
  'gentle-repose': ['cleric', 'paladin', 'wizard'],
  'prayer-of-healing': ['cleric', 'paladin'],
  'warding-bond': ['cleric', 'paladin'],
  // 3 круг
  'dispel-magic': ['artificer', 'bard', 'cleric', 'druid', 'paladin', 'ranger', 'sorcerer', 'warlock', 'wizard'],
  slow: ['bard', 'sorcerer', 'wizard'],
  'vampiric-touch': ['sorcerer', 'warlock', 'wizard'],
  revivify: ['artificer', 'cleric', 'druid', 'paladin', 'ranger'],
  'aura-of-vitality': ['cleric', 'druid', 'paladin'],
  'speak-with-dead': ['bard', 'cleric', 'wizard'],
  'elemental-weapon': ['artificer', 'druid', 'paladin', 'ranger'],
  'mass-healing-word': ['bard', 'cleric'],
  'meld-into-stone': ['cleric', 'druid', 'ranger'],
  // 4 круг
  'dominate-beast': ['druid', 'ranger', 'sorcerer'],
  'fire-shield': ['druid', 'sorcerer', 'wizard'],
  divination: ['cleric', 'druid', 'wizard'],
  'phantasmal-killer': ['bard', 'wizard'],
  'aura-of-life': ['cleric', 'paladin'],
  'aura-of-purity': ['cleric', 'paladin'],
  // 5 круг
  'bigbys-hand': ['artificer', 'sorcerer', 'wizard'],
  'cone-of-cold': ['druid', 'sorcerer', 'wizard'],
  'greater-restoration': ['artificer', 'bard', 'cleric', 'druid', 'paladin', 'ranger'],
  mislead: ['bard', 'warlock', 'wizard'],
  'rarys-telepathic-bond': ['bard', 'wizard'],
  'summon-draconic-spirit': ['wizard'],
  'teleportation-circle': ['bard', 'sorcerer', 'warlock', 'wizard'],
  'circle-of-power': ['artificer', 'cleric', 'paladin', 'wizard'],
  'planar-binding': ['bard', 'cleric', 'druid', 'warlock', 'wizard'],
  // 6 круг
  'flesh-to-stone': ['druid', 'sorcerer', 'wizard'],
  'mass-suggestion': ['bard', 'sorcerer', 'wizard'],
  'otilukes-freezing-sphere': ['sorcerer', 'wizard'],
  sunbeam: ['cleric', 'druid', 'sorcerer', 'wizard'],
  'heroes-feast': ['bard', 'cleric', 'druid'],
  'conjure-fey': ['druid'],
  // 7 круг
  'power-word-pain': ['bard', 'sorcerer', 'warlock', 'wizard'],
  'prismatic-spray': ['bard', 'sorcerer', 'wizard'],
  symbol: ['bard', 'cleric', 'druid', 'wizard'],
  // 8 круг
  demiplane: ['sorcerer', 'warlock', 'wizard'],
  'incendiary-cloud': ['druid', 'sorcerer', 'wizard'],
  sunburst: ['cleric', 'druid', 'sorcerer', 'wizard'],
  'antipathy-sympathy': ['bard', 'druid', 'wizard'],
  // 9 круг
  gate: ['cleric', 'sorcerer', 'warlock', 'wizard'],
  'prismatic-wall': ['bard', 'wizard'],
  weird: ['warlock', 'wizard'],
  'power-word-heal': ['bard', 'cleric'],
};
