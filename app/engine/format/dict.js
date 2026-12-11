// Словари формата: все слова, которыми записаны правила и герой.
// Правила D&D 2014 (сверка по dnd.su). Тексты описаний здесь не живут, только короткие имена.
// Новое слово добавляется строкой сюда; проверка (check.js) не пропустит слово, которого тут нет.

/** Шесть характеристик. */
export const ABILITIES = /** @type {const} */ (['str', 'dex', 'con', 'int', 'wis', 'cha']);

/** @type {Record<string,string>} */
export const ABILITY_NAMES = {
  str: 'Сила', dex: 'Ловкость', con: 'Телосложение', int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма',
};

/** 18 навыков: от какой характеристики и имя. @type {Record<string,{ab:string,n:string}>} */
export const SKILLS = {
  athletics: { ab: 'str', n: 'Атлетика' },
  acrobatics: { ab: 'dex', n: 'Акробатика' },
  sleight: { ab: 'dex', n: 'Ловкость рук' },
  stealth: { ab: 'dex', n: 'Скрытность' },
  arcana: { ab: 'int', n: 'Магия' },
  history: { ab: 'int', n: 'История' },
  investigation: { ab: 'int', n: 'Расследование' },
  nature: { ab: 'int', n: 'Природа' },
  religion: { ab: 'int', n: 'Религия' },
  animals: { ab: 'wis', n: 'Уход за животными' },
  insight: { ab: 'wis', n: 'Проницательность' },
  medicine: { ab: 'wis', n: 'Медицина' },
  perception: { ab: 'wis', n: 'Восприятие' },
  survival: { ab: 'wis', n: 'Выживание' },
  deception: { ab: 'cha', n: 'Обман' },
  intimidation: { ab: 'cha', n: 'Запугивание' },
  performance: { ab: 'cha', n: 'Выступление' },
  persuasion: { ab: 'cha', n: 'Убеждение' },
};

/** 13 видов урона. Имена в коде те же, что у живой панели (план 4.3). @type {Record<string,string>} */
export const DAMAGE = {
  blunt: 'Дробящий', pierce: 'Колющий', slash: 'Рубящий',
  fire: 'Огонь', cold: 'Холод', elec: 'Электричество', snd: 'Звук', acid: 'Кислота', poi: 'Яд',
  necro: 'Некротическая энергия', rad: 'Излучение', psy: 'Психическая энергия', force: 'Силовое поле',
};

/** 14 состояний и истощение. Что они делают, записано в правилах (rules/…/conditions). @type {Record<string,string>} */
export const CONDITIONS = {
  blinded: 'Ослеплённый', charmed: 'Очарованный', deafened: 'Оглохший', frightened: 'Испуганный',
  grappled: 'Схваченный', incapacitated: 'Недееспособный', invisible: 'Невидимый', paralyzed: 'Парализованный',
  petrified: 'Окаменевший', poisoned: 'Отравленный', prone: 'Сбитый с ног', restrained: 'Опутанный',
  stunned: 'Ошеломлённый', unconscious: 'Бессознательный', exhaustion: 'Истощение',
};

/** Школы магии. @type {Record<string,string>} */
export const SCHOOLS = {
  abjuration: 'Ограждение', conjuration: 'Вызов', divination: 'Прорицание', enchantment: 'Очарование',
  evocation: 'Воплощение', illusion: 'Иллюзия', necromancy: 'Некромантия', transmutation: 'Преобразование',
};

/** Размеры. @type {Record<string,string>} */
export const SIZES = { tiny: 'Крошечный', small: 'Маленький', medium: 'Средний', large: 'Большой', huge: 'Огромный', gargantuan: 'Громадный' };

/** Виды существ. @type {Record<string,string>} */
export const CREATURE_TYPES = {
  aberration: 'Аберрация', beast: 'Зверь', celestial: 'Небожитель', construct: 'Конструкт', dragon: 'Дракон',
  elemental: 'Элементаль', fey: 'Фея', fiend: 'Исчадие', giant: 'Великан', humanoid: 'Гуманоид',
  monstrosity: 'Монстр', ooze: 'Слизь', plant: 'Растение', undead: 'Нежить',
};

/** Мировоззрения. @type {Record<string,string>} */
export const ALIGNMENTS = {
  lg: 'Законно-добрый', ng: 'Нейтрально-добрый', cg: 'Хаотично-добрый',
  ln: 'Законно-нейтральный', n: 'Нейтральный', cn: 'Хаотично-нейтральный',
  le: 'Законно-злой', ne: 'Нейтрально-злой', ce: 'Хаотично-злой',
  none: 'Без мировоззрения', any: 'Любое',
};

/** Поля характера героя (hero.who.about): что игрок пишет о герое своими словами. @type {Record<string,string>} */
export const ABOUT = {
  traits: 'Черты характера', ideals: 'Идеалы', bonds: 'Привязанности', flaws: 'Слабости',
};

/** Языки из «Книги игрока» (стандартные, экзотические, тайные). Языки других книг добавлять строкой. @type {Record<string,string>} */
export const LANGS = {
  common: 'Общий', dwarvish: 'Дварфийский', elvish: 'Эльфийский', giant: 'Великаний', gnomish: 'Гномий',
  goblin: 'Гоблинский', halfling: 'Полуросликов', orc: 'Орочий',
  abyssal: 'Язык Бездны', celestial: 'Небесный', draconic: 'Драконий', deep: 'Глубинная речь',
  infernal: 'Инфернальный', primordial: 'Первичный', sylvan: 'Сильван', undercommon: 'Подземный',
  aquan: 'Акван', auran: 'Ауран', ignan: 'Игнан', terran: 'Терран',
  druidic: 'Друидический', thieves: 'Воровской жаргон',
  kraul: 'Язык краулов',
  // языки рас из других книг
  aarakocra: 'Ааракокр', gith: 'Гитский', grung: 'Грунг', leonin: 'Леонинский', loxodon: 'Локсодонов',
  minotaur: 'Минотавров', vedalken: 'Ведалкенский', quori: 'Квори',
};

/**
 * Книги редакции 2014. Мастер может выключать книги (поле hero.books).
 * Ключ записи в правилах: `book`. Новая книга добавляется строкой.
 * @type {Record<string,{n:string,en:string}>}
 */
export const BOOKS = {
  phb: { n: 'Книга игрока', en: "Player's Handbook" },
  dmg: { n: 'Руководство мастера', en: "Dungeon Master's Guide" },
  mm: { n: 'Бестиарий', en: 'Monster Manual' },
  xge: { n: 'Руководство Занатара обо всём', en: "Xanathar's Guide to Everything" },
  tce: { n: 'Котёл Таши со всякой всячиной', en: "Tasha's Cauldron of Everything" },
  lr: { n: 'Восстание локат', en: 'Locathah Rising' },
  wbtw: { n: 'Дикий за Гранью: приключение в Фейвайлде', en: 'The Wild Beyond the Witchlight' },
  eepc: { n: 'Дополнение игрока: Элементальное зло', en: "Elemental Evil Player's Companion" },
  scag: { n: 'Руководство приключенца по Побережью Мечей', en: "Sword Coast Adventurer's Guide" },
  vgm: { n: 'Справочник Воло по монстрам', en: "Volo's Guide to Monsters" },
  mtf: { n: 'Том врагов Морденкайнена', en: "Mordenkainen's Tome of Foes" },
  mpmm: { n: 'Мультивселенная Морденкайнена: монстры', en: 'Mordenkainen Presents: Monsters of the Multiverse' },
  ftd: { n: 'Сокровищница драконов Физбана', en: "Fizban's Treasury of Dragons" },
  egw: { n: 'Руководство исследователя Уайлдмаунта', en: "Explorer's Guide to Wildemount" },
  ggr: { n: 'Руководство гильдмастера по Равнике', en: "Guildmasters' Guide to Ravnica" },
  mot: { n: 'Мифические одиссеи Тероса', en: 'Mythic Odysseys of Theros' },
  erlw: { n: 'Эберрон: Восстание после Последней войны', en: 'Eberron: Rising from the Last War' },
  vrgr: { n: 'Руководство Ван Рихтена по Равенлофту', en: "Van Richten's Guide to Ravenloft" },
  scc: { n: 'Стриксхейвен: Учебная программа хаоса', en: 'Strixhaven: A Curriculum of Chaos' },
  aag: { n: 'Путеводитель по Астральному морю', en: "Astral Adventurer's Guide" },
  bgg: { n: 'Бигби: Слава великанов', en: 'Bigby Presents: Glory of the Giants' },
  dsotdq: { n: 'Драконье копьё: Тень Королевы драконов', en: 'Dragonlance: Shadow of the Dragon Queen' },
  bmt: { n: 'Книга многих вещей', en: 'The Book of Many Things' },
  ai: { n: 'Корпорация «Приобретения»', en: 'Acquisitions Incorporated' },
  sato: { n: 'Сигил и Внешние земли', en: 'Planescape: Sigil and the Outlands' },
  idrotf: { n: 'Долина Ледяного Ветра: Иней Девы', en: 'Icewind Dale: Rime of the Frostmaiden' },
  pota: { n: 'Принцы Апокалипсиса', en: 'Princes of the Apocalypse' },
  llk: { n: 'Потерянная лаборатория Квалиша', en: 'Lost Laboratory of Kwalish' },
  paitm: { n: 'Плейнскейп: Приключения в Мультивселенной', en: 'Planescape: Adventures in the Multiverse' },
  toa: { n: 'Гробница Аннигиляции', en: 'Tomb of Annihilation' },
  oota: { n: 'Из бездны', en: 'Out of the Abyss' },
  wdh: { n: 'Вотердип: Похищение драконов', en: 'Waterdeep: Dragon Heist' },
  sais: { n: 'Spelljammer: Приключения в космосе', en: 'Spelljammer: Adventures in Space' },
  bgdia: { n: 'Врата Балдура: Спуск в Авернус', en: "Baldur's Gate: Descent into Avernus" },
  gos: { n: 'Призраки Солёного Болота', en: 'Ghosts of Saltmarsh' },
  hotdq: { n: 'Охота за сокровищами Королевы драконов', en: 'Hoard of the Dragon Queen' },
  wbw: { n: 'Ведьмосвет: Приключение в Стране фей', en: 'The Wild Beyond the Witchlight' },
  // этап И (все предметы): книги и приключения, где есть свои вещи
  'adv-g': { n: 'Приключение мастера', en: 'Adventure' }, // тайна мастера: название не пишем нигде
  lmop: { n: 'Затерянные шахты Фанделвера', en: 'Lost Mine of Phandelver' },
  rot: { n: 'Возвышение Тиамат', en: 'The Rise of Tiamat' },
  skt: { n: 'Гром Короля Штормов', en: "Storm King's Thunder" },
  oga: { n: 'Груны сверху', en: 'One Grung Above' },
  ttp: { n: 'Набор черепахи', en: 'The Tortle Package' },
  xmts: { n: 'Отметка Х', en: 'X Marks the Spot' },
  wdmm: { n: 'Подземелье Безумного Мага', en: 'Waterdeep: Dungeon of the Mad Mage' },
  azfyt: { n: 'Зиб за твои мысли', en: 'A Zib for Your Thoughts' },
  hftt: { n: 'Охота на фессальгидру', en: 'Hunt for the Thessalhydra' },
  sdw: { n: 'Пробуждение спящего дракона', en: "Sleeping Dragon's Wake" },
  dc: { n: 'Божественный спор', en: 'Divine Contention' },
  imr: { n: 'Восстановление Адской машины', en: 'Infernal Machine Rebuild' },
  rmbre: { n: 'Потерянное подземелье Рикеднесса', en: 'The Lost Dungeon of Rickedness' },
  cm: { n: 'Тайны Свечного замка', en: 'Candlekeep Mysteries' },
  'aitfr-thp': { n: 'Приключения в Забытых королевствах: Скрытая страница', en: 'Adventures in the Forgotten Realms: The Hidden Page' },
  'aitfr-avt': { n: 'Приключения в Забытых королевствах: Зелёная гробница', en: 'Adventures in the Forgotten Realms: A Verdant Tomb' },
  'nrh-tlt': { n: 'NERDS: Затерянная гробница', en: 'NERDS Restoring Harmony: The Lost Tomb' },
  'nrh-at': { n: 'NERDS: Приключение вместе', en: 'NERDS Restoring Harmony: Adventure Together' },
  crcotn: { n: 'Зов Незердипа', en: 'Call of the Netherdeep' },
  jttrc: { n: 'Путешествия через Сияющую цитадель', en: 'Journeys through the Radiant Citadel' },
  lox: { n: 'Свет Ксарикса', en: 'Light of Xaryxis' },
  bam: { n: 'Астральный зверинец Бу', en: "Boo's Astral Menagerie" },
  kftgv: { n: 'Ключи от Золотого хранилища', en: 'Keys from the Golden Vault' },
  pabtso: { n: 'Фанделвер и ниже: Разбитый обелиск', en: 'Phandelver and Below: The Shattered Obelisk' },
  coa: { n: 'Цепи Асмодея', en: 'Chains of Asmodeus' },
  ditlcot: { n: 'Спуск в Затерянные пещеры Цойканта', en: 'Descent into the Lost Caverns of Tsojcanth' },
  veor: { n: 'Векна: Канун гибели', en: 'Vecna: Eve of Ruin' },
  qftis: { n: 'Задания Бесконечной лестницы', en: 'Quests from the Infinite Staircase' },
  tftyp: { n: 'Байки Зияющего портала', en: 'Tales from the Yawning Portal' },
};
// Русские имена книг для экрана сверяет тред текстов (D3); числа правил от них не зависят.

/**
 * Необязательные правила, которые мастер включает в hero.house.opt.
 * У записи правил это поле `opt`: запись действует, только если правило включено.
 * @type {Record<string,string>}
 */
export const OPTIONAL = {
  tce: 'Необязательные умения классов из «Котла Таши» (на dnd.su «опциональное умение»)',
  feats: 'Черты вместо увеличения характеристик',
  multi: 'Мультикласс',
  origin: 'Своё происхождение из «Котла Таши»: перенос прибавок расы к другим характеристикам',
};

/** Цена по времени: чем платят за действие. Долгие цены пишутся строкой '1 min', '10 min', '1 h', '8 h'. */
export const TIMES = ['action', 'bonus', 'reaction', 'free', 'auto', 'special'];
/** @type {Record<string,string>} */
export const TIME_NAMES = {
  action: 'Действие', bonus: 'Бонусное действие', reaction: 'Реакция',
  free: 'Без действия (в свой ход)', auto: 'Само, без решения игрока', special: 'Особое',
};

/**
 * Единицы длительности: '1 round', '10 min', '8 h', '7 d'. Ещё 'inst' (мгновенно), 'disp' (пока не рассеют), 'special',
 * 'next-turn-end' (до конца вашего следующего хода: если эффект начался в ваш ход, этот ход не считается).
 */
export const DUR_UNITS = ['round', 'min', 'h', 'd'];

/** Когда возвращается ресурс. Ещё можно имя события из TRIGGERS (например 'surge'). */
export const RECHARGE = ['short', 'long', 'dawn', 'dusk', 'turn', 'each-turn', 'round', 'init', 'never'];
/** @type {Record<string,string>} */
export const RECHARGE_NAMES = {
  short: 'Короткий или продолжительный отдых', long: 'Продолжительный отдых', dawn: 'Рассвет', dusk: 'Закат',
  turn: 'Начало вашего хода', 'each-turn': 'Каждый ход, свой и чужой (раз в ход)', round: 'Каждый раунд', init: 'Бросок инициативы', never: 'Не возвращается',
};

/** Формы области. */
export const AREAS = ['sphere', 'cube', 'cone', 'line', 'cylinder', 'square', 'wall', 'emanation'];

/** Дальность словом (числом пишутся футы, '1 mi' мили). */
export const RANGES = ['self', 'touch', 'sight', 'unlimited', 'special'];

/** Виды атаки. */
export const ATTACKS = ['melee-weapon', 'ranged-weapon', 'melee-spell', 'ranged-spell'];

/** Куда надевается вещь. */
export const EQ_SLOTS = ['armor', 'shield', 'main', 'off', 'both', 'head', 'neck', 'cloak', 'belt', 'hands', 'feet', 'ring1', 'ring2', 'worn'];

/** Категории вещей. */
/** Проклятие вещи (И9): когда срабатывает, что запрещает, чем снимается. */
export const CURSE_ON = ['attune', 'wear', 'carry', 'dm'];
export const CURSE_LOCK = ['attune', 'wear', 'part'];
export const CURSE_END = ['spell', 'wish', 'dm'];
export const ITEM_CATS = ['weapon', 'armor', 'shield', 'ammo', 'gear', 'tool', 'pack', 'focus', 'potion', 'scroll', 'ring', 'wand', 'rod', 'staff', 'wondrous', 'trinket', 'gem', 'art', 'trade'];
/** Что продаётся за полную цену (PHB, «Продажа сокровищ»): драгоценные камни, предметы искусства и украшения, торговые товары. Остальное снаряжение — за половину. */
export const SELL_FULL = ['gem', 'art', 'trade'];
/** Ориентир цены волшебной вещи по редкости, зм от и до (DMG «Покупка и продажа волшебных вещей», XGE «Цены волшебных вещей»); расходуемые (зелья, свитки) вдвое дешевле. Это совет, цену называет мастер. */
export const MAGIC_VALUE = { common: [50, 100], uncommon: [101, 500], rare: [501, 5000], 'very-rare': [5001, 50000], legendary: [50001, null] };
/** Свойства оружия. */
export const WEAPON_PROPS = ['ammunition', 'finesse', 'heavy', 'light', 'loading', 'reach', 'special', 'thrown', 'two-handed', 'versatile'];
/** Редкость волшебных вещей. */
export const RARITY = ['common', 'uncommon', 'rare', 'very-rare', 'legendary', 'artifact', 'varies', 'unknown'];

/** Виды заклинательства класса. known — знает (чародей), prepared — готовит (друид, жрец), book — книга (волшебник), pact — магия договора. */
export const CAST_KINDS = ['known', 'prepared', 'book', 'pact'];
/** Насколько класс заклинатель (для мультикласса и таблицы ячеек). */
export const CASTER = ['full', 'half', 'half-up', 'third', 'pact', 'none'];

/** Ячейки полного заклинателя по уровню заклинателя 1–20 (круги 1–9). Сверено с таблицей чародея на dnd.su. */
export const FULL_SLOTS = [
  [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

/** Бонус мастерства по уровню персонажа 1–20. */
export const PROF_BONUS = [2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6];

/** Покупка характеристик: сколько очков стоит значение (всего 27). @type {Record<number,number>} */
export const POINT_BUY = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
export const POINT_BUY_TOTAL = 27;
/** Стандартный набор значений. */
export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

/** Опыт для уровней 1–20 (сколько нужно иметь, чтобы быть на уровне). */
export const XP_LEVELS = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];

/** Классы редакции 2014: id для списков заклинаний (Spell.lists) и lvl.<класс> в формулах. @type {Record<string,string>} */
export const CLASS_IDS = {
  artificer: 'Изобретатель', barbarian: 'Варвар', bard: 'Бард', cleric: 'Жрец', druid: 'Друид', fighter: 'Воин',
  monk: 'Монах', paladin: 'Паладин', ranger: 'Следопыт', rogue: 'Плут', sorcerer: 'Чародей', warlock: 'Колдун', wizard: 'Волшебник',
};

/** Показатель опасности → опыт. Сверено с таблицей «Бестиария». @type {Record<string,number>} */
export const CR_XP = {
  0: 10, 0.125: 25, 0.25: 50, 0.5: 100, 1: 200, 2: 450, 3: 700, 4: 1100, 5: 1800, 6: 2300, 7: 2900, 8: 3900, 9: 5000, 10: 5900,
  11: 7200, 12: 8400, 13: 10000, 14: 11500, 15: 13000, 16: 15000, 17: 18000, 18: 20000, 19: 22000, 20: 25000,
  21: 33000, 22: 41000, 23: 50000, 24: 62000, 25: 75000, 26: 90000, 27: 105000, 28: 120000, 29: 135000, 30: 155000,
};

/**
 * Особые механики кодом (Act.hook, Feature.hook). Новое имя добавлять сюда вместе с описанием; код — рядом с классом.
 * @type {Record<string,string>}
 */
export const HOOKS = {
  'flexible-casting': 'Свободное заклинательство: ячейка ↔ единицы чародейства по таблице',
  'wild-surge': 'Волна дикой магии: к20 после заклинания чародея 1 круга и выше, на «1» — таблица к100',
  'chaos-bolt': 'Снаряд хаоса: вид урона по к8, прыжок на дубль',
  'tides-of-chaos': 'Поток хаоса: преимущество; возвращается после волны',
  'relentless': 'Непоколебимая стойкость: вместо 0 хитов остаётся 1',
  'half-dmg': 'Невероятное уклонение: реакцией урон попавшей атаки вдвое (отмечается вместе с уроном)',
  'wild-shape': 'Дикий облик: хиты и характеристики зверя, переход урона обратно',
  'action-surge': 'Всплеск действий: ещё одно действие в этот ход',
  'maneuver': 'Приём: кость превосходства добавляется к атаке или урону',
  'controlled-chaos': 'Контролируемый хаос: по таблице волн бросают дважды и выбирают',
  'archdruid': 'Архидруид: дикий облик без ограничения, компоненты без цены не нужны',
  'recover-slots': 'Возврат ячеек после короткого отдыха: сумма кругов до половины уровня класса (вверх), не выше 5 круга (Естественное восстановление, Магическое восстановление)',
  'absorb-elements': 'Поглощение стихий: сопротивление виду урона, на который сработала реакция, и кости этого вида к первой рукопашной атаке',
  'add-to-roll': 'кость умения прибавляется к уже сделанному броску к20 из журнала (opts.roll) или к чужому броску словами: Любимчик богов, Подчинение удачи',
  'spell-bombardment': 'Разрушительные заклинания: на кости урона заклинания выпал максимум — ещё одна такая кость к урону',
  'regain-slot': 'вернуть самую младшую потраченную ячейку заклинаний (строка волны дикой магии)',
  'regain-points': 'вернуть все потраченные единицы чародейства (строка волны дикой магии)',
  'extra-action': 'ещё одно действие прямо сейчас (строка волны дикой магии)',
  'arcane-ward': 'Магическая защита (школа Ограждения): создать с полными хитами, подзарядить заклинанием ограждения (+2 за круг), принять урон на себя (и за союзника — Проекция защиты)',
  portent: 'Знамение (школа Прорицания): после продолжительного отдыха бросить к20 заранее (state.dice.portent), потом заменить бросок одним из чисел',
  'harness-divine-power': 'Обуздание божественной силы (жрец, «Котёл Таши»): вернуть одну потраченную ячейку круга не выше половины бонуса мастерства (вверх); opts.slot — какой круг',
  'pact-restore': 'Таинственный мастер (колдун 20 уровня): за минуту вернуть все потраченные ячейки магии договора; раз до продолжительного отдыха',
  'escape-grapple': 'Высвободиться из захвата: Атлетика или Акробатика против Атлетики схватившего; ничья — захват держится',
};

/** Тайминг заговора: 1 на 1–4 уровне, 2 на 5–10, 3 на 11–16, 4 на 17–20 (переменная формул `tier`). */
export const CANTRIP_TIERS = [1, 5, 11, 17];

/** Монеты и сколько медных в каждой. @type {Record<string,number>} */
export const COINS = { cp: 1, sp: 10, ep: 50, gp: 100, pp: 1000 };

/**
 * Ключи изменений (Mod.k). Вместо <...> подставляется слово из словаря.
 * op: add — складывается; max — берётся наибольшее; min — наименьшее; mul — перемножается;
 * calc — формула-кандидат, берётся лучшая (КД без доспеха); flag — есть или нет; list — собирается список.
 * @type {Array<[string, 'add'|'max'|'min'|'mul'|'calc'|'flag'|'list', string]>}
 */
export const MODS = [
  ['ab.<ab>', 'add', 'прибавка к значению характеристики'],
  ['ab.<ab>.min', 'max', 'значение характеристики не ниже'],
  ['ab.<ab>.cap', 'max', 'предел характеристики вместо 20'],
  ['ac', 'add', 'прибавка к Классу Доспеха'],
  ['ac.calc', 'calc', 'способ считать КД без доспеха; берётся лучший'],
  ['ac.min', 'max', 'КД не ниже'],
  ['hp.max', 'add', 'прибавка к максимуму хитов'],
  ['hp.max.mul', 'mul', 'множитель максимума хитов'],
  ['speed.<move>', 'max', 'скорость не меньше'],
  ['speed.<move>.add', 'add', 'прибавка к скорости'],
  ['speed.mul', 'mul', 'множитель всех скоростей'],
  ['hover', 'flag', 'может парить'],
  ['size', 'max', 'размер (на ступень больше: 1)'],
  ['save.<ab>', 'add', 'прибавка к спасброску'],
  ['save.all', 'add', 'прибавка ко всем спасброскам'],
  ['save.prof.<ab>', 'flag', 'владение спасброском'],
  ['save.fail.<ab>', 'flag', 'спасбросок проваливается сам'],
  ['check.fail', 'flag', 'проверка проваливается сама (с условием: какие проверки — sense:sight, vs:grapple)'],
  ['check.<ab>', 'add', 'прибавка к проверкам характеристики'],
  ['check.all', 'add', 'прибавка ко всем проверкам'],
  ['check.half', 'flag', 'половина бонуса мастерства к проверкам без владения (вниз)'],
  ['check.half.up.<ab>', 'flag', 'половина бонуса мастерства (вверх) к проверкам без владения'],
  ['check.exp.<ab>', 'flag', 'двойной бонус мастерства к проверкам характеристики'],
  ['skill.<skill>', 'add', 'прибавка к навыку'],
  ['skill.prof.<skill>', 'flag', 'владение навыком'],
  ['skill.exp.<skill>', 'flag', 'компетентность: двойной бонус мастерства'],
  ['passive.<skill>', 'add', 'прибавка к пассивному значению навыка'],
  ['init', 'add', 'прибавка к инициативе'],
  ['roll.min.<roll>', 'max', 'выпавшее на к20 ниже числа считается этим числом'],
  ['adv.<roll>', 'flag', 'преимущество'],
  ['dis.<roll>', 'flag', 'помеха'],
  ['noadv.<roll>', 'flag', 'бросок не может быть с преимуществом (по вам: noadv.attacked)'],
  ['atk.<atk>', 'add', 'прибавка к броску атаки'],
  ['dmg.<atk>', 'add', 'прибавка к урону'],
  ['dmg.dice.<atk>', 'add', 'лишняя кость урона'],
  ['atk.magic', 'flag', 'атаки считаются магическими (против сопротивления немагическим)'],
  ['crit.range', 'min', 'критическое попадание с этого числа на к20'],
  ['crit.dice', 'add', 'лишние кости оружия при критическом попадании'],
  ['attacks', 'max', 'сколько атак за действие Атака'],
  ['dmg.reroll', 'max', 'перебросить кости урона с выпавшим не больше числа'],
  ['dmg.die.min', 'max', 'кость урона ниже числа считается этим числом'],
  ['dmg.taken', 'add', 'прибавка к полученному урону (минус — урон меньше)'],
  ['dmg.offhand.mod', 'flag', 'к урону второй рукой прибавляется модификатор характеристики'],
  ['weapon.ab', 'calc', 'модификатор для атак и урона оружием (берётся лучший)'],
  ['weapon.die', 'max', 'кость урона оружия не меньше (к8: 8)'],
  ['unarmed.die', 'max', 'кость урона безоружного удара (к6: 6); без неё урон 1 + Сила'],
  ['unarmed.ab.<ab>', 'flag', 'безоружный удар может брать эту характеристику вместо Силы (Руки астрального тела: Мудрость)'],
  ['martial.die', 'max', 'Боевые искусства монаха: кость безоружного удара и оружия монаха, Ловкость вместо Силы; ядро само требует, чтобы в руках было только оружие монаха'],
  ['monk.weapon.<weapon>', 'flag', 'это оружие считается оружием монаха (Выбранное оружие, оружие кэнсэя)'],
  ['d20.reroll1', 'flag', 'единицу на к20 можно перебросить'],
  ['heal.spell', 'add', 'прибавка к лечению заклинанием (формула может брать slot: Ученик жизни — 2 + круг)'],
  ['heal.back', 'add', 'накладывая лечащее заклинание на другого, сами восстанавливаете столько хитов (Благословенный целитель)'],
  ['heal.max', 'flag', 'кости лечения заклинаний не бросаются: каждая — наибольшая (Высшее исцеление)'],
  ['spell.dc', 'add', 'прибавка к Сл заклинаний'],
  ['spell.atk', 'add', 'прибавка к атаке заклинаниями'],
  ['res.<dmg>', 'flag', 'сопротивление урону'],
  ['res.all', 'flag', 'сопротивление всем видам урона'],
  ['imm.<dmg>', 'flag', 'иммунитет к урону'],
  ['vuln.<dmg>', 'flag', 'уязвимость к урону'],
  ['vuln.all', 'flag', 'уязвимость ко всем видам урона'],
  ['ignore.res.<dmg>', 'flag', 'ваш урон этого вида не смягчается сопротивлением'],
  ['cimm.<cond>', 'flag', 'иммунитет к состоянию'],
  ['immune.<tag>', 'flag', 'на вас не действует (магический сон, болезни …)'],
  ['sense.<sense>', 'max', 'особое чувство, футов'],
  ['sense.<sense>.add', 'add', 'прибавка к дальности чувства'],
  ['lang.<lang>', 'flag', 'язык'],
  ['breathe.water', 'flag', 'дышит под водой'],
  ['prof.armor.<armor>', 'flag', 'владение доспехами'],
  ['prof.weapon.<weapon>', 'flag', 'владение оружием (simple, martial или id оружия)'],
  ['prof.tool.<tool>', 'flag', 'владение инструментом (id вещи)'],
  ['tool.exp.<tool>', 'flag', 'компетентность с инструментом: двойной бонус мастерства, если владеете (Компетентность плута)'],
  ['carry.mul', 'mul', 'множитель грузоподъёмности'],
  ['cast.somatic.full', 'flag', 'соматический компонент с занятыми руками'],
  ['cast.opportunity', 'flag', 'заклинание вместо провоцированной атаки'],
  ['cast.form', 'flag', 'накладывает заклинания в облике зверя'],
  ['ritual.book', 'flag', 'ритуалы из книги класса без подготовки, и известные заклинания класса с пометкой ритуала — ритуалом (Книга древних секретов колдуна)'],
  ['no.<act>', 'flag', 'не может (действия, реакции, перемещаться, говорить …)'],
  ['crit.taken.near', 'flag', 'любое попадание с 5 футов по вам критическое'],
  ['pool.<choice>', 'list', 'выбор берёт и из этого списка заклинаний класса'],
  ['back.<res>.<rest>', 'add', 'ресурс ещё возвращается: сколько и когда'],
  ['free.<res>', 'flag', 'ресурс не тратится: умение с ним без ограничения (Архидруид — Дикий облик)'],
  ['copy.half.<school>', 'flag', 'переписать заклинание этой школы в книгу — вдвое меньше золота и времени (Знаток школы волшебника)'],
  ['x.<var>', 'max', 'особая величина механики класса (читается формулами как x.имя)'],
  ['x.<var>.add', 'add', 'прибавка к особой величине'],
];

/** Подстановки в ключах MODS. @type {Record<string,string[]|null>} null — свободное слово латиницей. */
export const MOD_SLOTS = {
  ab: [...ABILITIES],
  move: ['walk', 'fly', 'swim', 'climb', 'burrow'],
  school: Object.keys(SCHOOLS),
  skill: Object.keys(SKILLS),
  dmg: Object.keys(DAMAGE),
  cond: Object.keys(CONDITIONS),
  sense: ['darkvision', 'blindsight', 'tremorsense', 'truesight', 'invisible'],
  lang: Object.keys(LANGS),
  armor: ['light', 'medium', 'heavy', 'shield'],
  atk: ['all', 'weapon', 'melee', 'ranged', 'spell', 'melee-weapon', 'ranged-weapon', 'melee-spell', 'ranged-spell', 'unarmed'],
  act: ['action', 'bonus', 'reaction', 'move', 'speech', 'cast', 'opportunity'],
  rest: ['short', 'long', 'dawn', 'turn', 'init', 'init-empty', 'short-empty'],
  // свободные слова: проверка смотрит, что такое есть в правилах
  weapon: null, tool: null, tag: null, choice: null, res: null, var: null, roll: null,
};

/**
 * Бросок, к которому относятся adv/dis/roll.min. Формат: вид или вид.уточнение.
 * save.<ab>, check.<ab>, skill.<skill>, attack(.melee|.ranged), attacked(.melee|.ranged) — атаки по вам, init, conc, death.
 */
export const ROLLS = ['save', 'check', 'skill', 'attack', 'attacked', 'init', 'conc', 'death', 'd20'];

/**
 * Условие изменения (Mod.if). Слова через « & », «!» перед словом — «не», варианты значения через «|».
 * Пример: 'armor:none & !shield', 'type:$draconic-ancestor.dmg', 'vs:charmed'.
 * core — ядро знает само и применяет без вопросов. ask — ядро не знает: экран показывает как подсказку
 * или спрашивает игрока; такое изменение никогда не применяется молча.
 * @type {Record<string,{kind:'core'|'ask', values: string[]|null|'any', n:string}>}
 */
export const IF = {
  armor: { kind: 'core', values: ['none', 'light', 'medium', 'heavy', 'any'], n: 'какой доспех надет' },
  shield: { kind: 'core', values: null, n: 'держит щит' },
  wield: { kind: 'core', values: ['melee', 'ranged', 'one', 'two', 'none'], n: 'что в руках' },
  weapon: { kind: 'core', values: WEAPON_PROPS, n: 'свойство оружия этой атаки' },
  atk: { kind: 'core', values: ['melee', 'ranged', 'weapon', 'spell', 'unarmed'], n: 'вид этой атаки' },
  ab: { kind: 'core', values: [...ABILITIES], n: 'характеристика этого броска' },
  spell: { kind: 'core', values: null, n: 'это заклинание (spell:id — именно это заклинание)' },
  cls: { kind: 'core', values: 'any', n: 'заклинание этого класса' },
  lvl: { kind: 'core', values: 'any', n: 'круг заклинания не ниже (lvl:1)' },
  cantrip: { kind: 'core', values: null, n: 'заклинание — заговор (круг 0)' },
  school: { kind: 'core', values: Object.keys(SCHOOLS), n: 'школа заклинания' },
  type: { kind: 'core', values: Object.keys(DAMAGE), n: 'вид урона этого броска' },
  prof: { kind: 'core', values: null, n: 'бросок с владением' },
  act: { kind: 'core', values: 'any', n: 'действует эффект (id)' },
  cond: { kind: 'core', values: Object.keys(CONDITIONS), n: 'есть состояние' },
  form: { kind: 'core', values: null, n: 'в облике зверя или другом облике' },
  conc: { kind: 'core', values: null, n: 'держит концентрацию' },
  hp: { kind: 'core', values: ['half', 'zero'], n: 'хиты не больше половины / ноль' },
  mode: { kind: 'core', values: 'any', n: 'режим=вариант (mode:lunar-phase=full)' },
  turn: { kind: 'core', values: ['own', 'other'], n: 'в свой ход / в чужой' },
  see: { kind: 'core', values: Object.keys(CONDITIONS), n: 'источник состояния в поле зрения (state.cond[].far не стоит)' },
  has: { kind: 'core', values: ['save', 'atk', 'dmg', 'heal', 'conc', 'touch', 'range', 'dur', 'one-target'], n: 'у заклинания есть …' },
  time: { kind: 'core', values: TIMES, n: 'время накладывания заклинания' },
  pay: { kind: 'core', values: ['alt'], n: 'оплачено другим способом (payAlt), а не ячейкой или использованием' },
  with: { kind: 'core', values: 'any', n: 'атака этой вещью (with:<id вещи>): удар посохом с зарядом' },
  vs: { kind: 'ask', values: 'any', n: 'спасбросок или проверка против … (слово из TAGS)' },
  near: { kind: 'ask', values: 'any', n: 'в пределах футов (near:5)' },
  light: { kind: 'ask', values: ['bright', 'dim', 'dark', 'sun'], n: 'освещение' },
  sense: { kind: 'ask', values: ['sight', 'hear', 'smell'], n: 'проверка полагается на чувство' },
  target: { kind: 'ask', values: 'any', n: 'цель такая (слово из TAGS или вид существа)' },
  // цель боя (state.foes) ядро знает, только если её назвали в событии (attack {foe}, offers {foe}); иначе — вопрос
  foe: { kind: 'ask', values: 'any', n: 'цель этой атаки отмечена эффектом героя (foe:hex — та, на ком Сглаз)' },
  ally: { kind: 'ask', values: ['near'], n: 'союзник рядом с целью' },
  terrain: { kind: 'ask', values: 'any', n: 'местность' },
  moved: { kind: 'ask', values: ['half', 'none'], n: 'в этот ход переместились не больше чем на половину скорости / не перемещались' },
  item: { kind: 'ask', values: ['magic', 'infused', 'alchemist', 'pact'], n: 'бросок волшебной вещью / вещью с вашим вливанием / заклинание через инструменты алхимика (изобретатель) / оружием договора (колдун)' },
};

/**
 * Изменения заклинания (метамагия, Act.alter). @type {Record<string,string>}
 */
export const ALTERS = {
  time: 'время накладывания становится v',
  range: 'дальность ×v; касание становится 30 футов',
  dur: 'длительность ×v, не больше 24 часов',
  comp: 'без компонентов из v (VS); расходуемый материал нужен всегда',
  target: 'ещё v целей',
  'save.dis': 'одна цель с помехой на первый спасбросок',
  protect: 'v существ сами преуспевают в спасброске',
  'dmg.reroll': 'перебросить до v костей урона',
  'atk.reroll': 'перебросить к20 промаха',
  'dmg.type': 'сменить вид урона на один из v',
  'cost.down': 'цена метамагии меньше на v',
  'heal.reroll': 'перебросить кости лечения (v — сколько, any — все)',
  'tgt.near': 'вместо одной цели две в пределах v футов друг от друга',
  'caster.sees': 'заклинатель видит сквозь то, что создал этим заклинанием',
  'dmg.max': 'урон по максимуму: каждая кость считается наибольшей',
};

/** Домашние правила мастера (hero.house.rules). Слово мастера выше книги (завет 13). @type {Record<string,string>} */
export const HOUSE_RULES = {
  comp_no_gold: 'платный компонент нужен в сумке, золото не списывается; тратится, только если заклинание его расходует',
  insp_any: 'вдохновение — переброс одного любого кубика',
  feet: 'расстояния в футах',
  hp_avg: 'хиты при новом уровне только средние',
};

/** Слова для vs:, target:, immune.<tag> и tags у записей. Новое слово добавлять строкой. @type {Record<string,string>} */
export const TAGS = {
  charmed: 'очарование', frightened: 'испуг', poison: 'яд', disease: 'болезни', magic: 'магия', spell: 'заклинания',
  'sleep-magic': 'магический сон', dragon: 'драконы', trap: 'ловушки', undead: 'нежить', fiend: 'исчадия',
  beast: 'звери', 'shape-changer': 'перевёртыши', nonmagical: 'немагические атаки', aging: 'магическое старение',
  teleport: 'перемещение', light: 'свет', darkness: 'тьма', summon: 'призыв', heal: 'лечение',
  sound: 'звуковое', concentration: 'концентрация', grapple: 'захват', alcohol: 'алкоголь',
  'magic-missile': 'заклинание «Волшебная стрела»',
  illusion: 'иллюзии', paralyzed: 'состояние «парализованный»', stonework: 'каменная работа', forgery: 'подделки',
  'weapon-attack': 'атаки оружием',
  infusion: 'вливание изобретателя: вещь с ним — волшебная; одновременно не больше столбца «Вещи с вливанием»',
  tinkering: 'Магический мастеровой изобретателя: свойство крошечного предмета',
  chosen: 'существо, выбранное заклинанием',
  blinded: 'ослепление', deafened: 'глухота', stunned: 'ошеломление',
  dying: 'существо с 0 хитов',
  sleep: 'сон любым способом (Облик луны колдуна)',
  cursed: 'цель вашего проклятия (Проклятие Ведьмовского клинка)',
  'magic-plants': 'растения, созданные или изменённые магией, чтобы мешать движению (Опутывание)',
  'favored-enemy': 'ваш избранный враг (следопыт: Избранный враг или Предпочтительный противник)',
  opportunity: 'провоцированная атака',
  prey: 'цель «Добычи убийцы» (Убийца чудовищ)',
  large: 'существо Большого размера и крупнее',
  'not-acted': 'существо, которое ещё не сделало ход в этом бою (Ликвидация плута)',
  surprised: 'существо, застигнутое врасплох',
  impostor: 'существо, заподозрившее подражание (Самозванец плута)',
  lie: 'понять, лжёт ли существо (Слух на обман)',
  lift: 'толкать, тянуть, поднимать или ломать предметы (Аспект медведя)',
  visible: 'эффект, который вы видите: ловушки, заклинания (Чувство опасности варвара)',
};

/**
 * События мира, на которые отвечает реакция или само умение (Act.when, Recover.on).
 * @type {Record<string,string>}
 */
export const TRIGGERS = {
  hit: 'по вам попала атака',
  'hit-melee': 'по вам попала рукопашная атака',
  'missed-me': 'по вам промахнулись рукопашной атакой',
  attacked: 'вас атакуют (до броска)',
  'magic-missile': 'вы стали целью «Волшебной стрелы»',
  damage: 'вы получаете урон',
  'damage-elemental': 'вы получаете урон звуком, кислотой, огнём, холодом или электричеством',
  zero: 'ваши хиты опускаются до 0',
  'fail-save': 'вы провалили спасбросок',
  save: 'существо заставляет вас сделать спасбросок (до броска)',
  'fail-check': 'вы провалили проверку характеристики',
  check: 'вы бросили проверку характеристики (итог ещё не объявлен)',
  miss: 'вы промахнулись атакой',
  'spell-miss': 'вы промахнулись атакой заклинанием',
  crit: 'вы попали критически',
  'see-cast': 'вы видите, как существо накладывает заклинание',
  fall: 'вы или существо падает',
  cast: 'вы наложили заклинание',
  'cast-dmg': 'ваше заклинание наносит урон',
  'dmg-roll': 'вы бросаете урон заклинания',
  'cast-save': 'вы наложили заклинание, от которого делают спасбросок',
  'heal-roll': 'бросок лечения заклинанием рядом с вами',
  'turn-start': 'начало вашего хода',
  'turn-end': 'конец вашего хода',
  init: 'бросок инициативы',
  'enemy-leaves': 'враг уходит из вашей досягаемости',
  'ally-attacked': 'атакуют существо рядом с вами',
  'ally-hit': 'по существу рядом с вами попали',
  'other-roll': 'другое видимое существо бросает к20',
  'adv-roll': 'существо бросает к20 с преимуществом или помехой',
  surge: 'случилась волна дикой магии',
  'armor-on': 'вы надели доспех',
  attack: 'вы совершили атаку',
  'rest-short': 'вы закончили короткий отдых',
  'rest-long': 'вы закончили продолжительный отдых',
  'half-save': 'вы делаете спасбросок Ловкости от эффекта «при успехе половина урона»',
  pushed: 'эффект сдвигает вас на 5 футов и больше или сбивает с ног',
  'near-enter': 'видимое существо входит в пределы 10 футов от вас или начинает там ход (Ореол спор)',
  'near-death': 'рядом с вами умирает существо (Грибное заражение, Прижигающее пламя)',
  'enter-flame': 'видимое существо входит в пространство спектрального пламени',
  'my-hit': 'вы попали атакой по существу',
  'enter-reach': 'видимое существо входит в досягаемость вашего оружия',
  move: 'вы перемещаетесь',
  'ally-damage': 'видимое существо рядом с вами получает урон',
  'end-turn-near': 'видимое существо заканчивает ход рядом с вами',
  'start-turn-near': 'видимое существо начинает ход рядом с вами (Пугающая личина цепного дьявола)',
  'echo-gone': 'ваше эхо уничтожено уроном',
  'i-spoke': 'вы только что что-то сказали (Дар красноречия)',
  'charm-try': 'существо пытается вас очаровать (Чарующая защита Архифеи)',
  kill: 'вы опустили хиты враждебного существа до 0 (Благословение Тёмного, покровитель Исчадие)',
  'ally-save': 'вы или видимое существо рядом с вами преуспели в спасброске (Бдительный упрёк: Интеллекта, Мудрости или Харизмы)',
  'foe-attacks': 'существо под вашим эффектом совершает атаку (Душа мщения паладина: цель Клятвы вражды)',
  'check-or-save': 'вы или видимое существо в 30 футах делаете проверку характеристики или спасбросок (Проблеск гениальности изобретателя)',
};

/**
 * Переменные формул. Число в скобках после d — количество костей: '(slot+5)d6'.
 * Где формула стоит, там и берутся значения: в умении класса clvl — уровень этого класса,
 * в заклинании slot — круг ячейки, в существе — значения призвавшего героя.
 * @type {Record<string,string>}
 */
export const VARS = {
  lvl: 'уровень персонажа',
  clvl: 'уровень класса, которому принадлежит умение',
  'lvl.<cls>': 'уровень в названном классе',
  pb: 'бонус мастерства',
  'mod.<ab>': 'модификатор характеристики',
  'score.<ab>': 'значение характеристики',
  'col.<name>': 'колонка таблицы класса на уровне класса (col.points)',
  slot: 'круг ячейки, которой наложено заклинание (без ячейки — круг заклинания)',
  tier: 'ступень заговора: 1, 2, 3, 4 (уровни 1, 5, 11, 17)',
  pact: 'круг ячеек магии договора (колдун; 0 — ячеек договора нет)',
  'spell.dc': 'Сл спасброска заклинаний',
  'spell.atk': 'бонус атаки заклинаниями',
  'spell.mod': 'модификатор базовой характеристики заклинаний',
  'speed.<move>': 'текущая скорость',
  'hp.max': 'максимум хитов',
  'x.<var>': 'особая величина механики (пишется изменением x.<var>)',
  n: 'сколько потрачено (единиц, зарядов), когда игрок выбирает число',
  die: 'размер кости запаса, которым заплатили (кость превосходства к8, к10, к12; к6 у «Превосходящей техники»)',
  dmg: 'сколько урона пришло (для ответа на урон)',
  attuned: 'сколько волшебных вещей у героя настроено сейчас (Душа изобретения: +1 к спасброскам за каждую)',
  used: 'сколько раз умение уже сработало с последнего восстановления запаса (Непреклонная ярость варвара: Сл 10 + 5 × used)',
};

/** Функции формул. */
export const FUNCS = ['max', 'min', 'floor', 'ceil', 'abs', 'step'];

/**
 * Команды: что экран просит у ядра (apply(hero, command, rules)). f — поля: тип, «?» в конце — можно не писать.
 * Типы: id, ids, int, num, bool, str, ab, skill, dmg, cond, obj, list.
 * @type {Record<string,{n:string, f:Record<string,string>}>}
 */
export const COMMANDS = {
  // sense — проверка полагается на зрение или слух ('sight' | 'hear'): ослеплённый или оглохший проваливает её сам
  'roll.check': { n: 'проверка характеристики или навыка', f: { ab: 'ab', skill: 'skill?', tags: 'list?', adv: 'int?', insp: 'bool?', sense: 'str?' } },
  'roll.save': { n: 'спасбросок', f: { ab: 'ab', tags: 'list?', adv: 'int?', dc: 'int?', insp: 'bool?' } },
  'roll.init': { n: 'инициатива', f: { adv: 'int?' } },
  'roll.death': { n: 'спасбросок от смерти', f: {} },
  'roll.free': { n: 'просто бросок костей', f: { dice: 'str' } },
  // mode: 'hit' (по умолчанию) — бросок атаки; 'dmg' — урон после попадания; 'crit' — урон критического попадания.
  // slot и type — для урона заклинания с атакой: каким кругом наложено, какой вид урона выбран.
  // meta — только ['empowered'] при броске урона заклинания с атакой (Усиленное заклинание).
  // foe — по какой цели боя (state.foes): отметки на ней (Сглаз, Клятва вражды) прибавляются сами.
  // ray — бросок следующего луча заклинания, наложенного «по одному» (cast {one: true}): цена уже заплачена.
  // rays — урон нескольких попавших лучей одним шагом (mode 'dmg'): по элементу на луч, true — крит этого луча;
  //   выбранные добавки и прибавка «раз за заклинание» (Родство со стихией) идут к первому лучу, то, что срабатывает
  //   само (Сглаз), — к каждому; out.rays — урон каждого. from — номер первого луча шага (урон по очереди: 1, 2…).
  attack: { n: 'атака оружием, заклинанием или существом; add — добавки после попадания [{act, opts?}]', f: { with: 'id', mode: 'str?', adv: 'int?', tags: 'list?', slot: 'int?', type: 'dmg?', insp: 'bool?', vs: 'str?', meta: 'ids?', add: 'list?', foe: 'str?', ray: 'bool?', rays: 'list?', from: 'int?' } },
  reroll: { n: 'перебросить кубик из журнала бросков (вдохновение, умение)', f: { roll: 'str', die: 'int?', via: 'str' } },
  // one — заклинание с несколькими лучами (Палящий луч): атаки не бросаются сразу, каждый луч — attack {ray: true}
  cast: { n: 'наложить заклинание', f: { spell: 'id', slot: 'int?', via: 'str?', meta: 'ids?', opts: 'obj?', one: 'bool?' } },
  use: { n: 'использовать умение (Act)', f: { act: 'id', opts: 'obj?' } },
  'res.set': { n: 'поправить ресурс вручную', f: { res: 'id', used: 'int' } },
  'slot.set': { n: 'поправить ячейки вручную', f: { lvl: 'int', used: 'int' } },
  // magic — удар магический (волшебное оружие, заклинание); weapon — урон от атаки оружием.
  // Нужны только когда у героя есть сопротивление «немагическому» или «атакам оружием»: без них ядро спросит (need).
  'hp.damage': { n: 'меня ранили', f: { n: 'int', type: 'dmg?', crit: 'bool?', magic: 'bool?', weapon: 'bool?', dex: 'str?', dodge: 'bool?' } },
  'hp.heal': { n: 'меня вылечили', f: { n: 'int' } },
  'hp.temp': { n: 'временные хиты', f: { n: 'int' } },
  'death.stable': { n: 'стабилизировали (Медицина, «Уход за умирающим»)', f: {} },
  'conc.drop': { n: 'прекратить концентрацию', f: {} },
  'act.end': { n: 'закончить действующий эффект', f: { id: 'id' } },
  // by — кто наложил (очаровал, испугал, схватил); far — источник страха вне поля зрения; n — сколько ступеней истощения
  'cond.on': { n: 'состояние наложено', f: { id: 'cond', src: 'str?', dur: 'str?', by: 'str?', far: 'bool?', n: 'int?' } },
  'cond.off': { n: 'состояние снято', f: { id: 'cond', n: 'int?' } },
  stand: { n: 'встать (сбит с ног): половина скорости', f: {} },
  'exh.set': { n: 'истощение', f: { n: 'int' } },
  'rest.short': { n: 'короткий отдых', f: { hd: 'int?' } },
  'rest.long': { n: 'продолжительный отдых', f: { prep: 'obj?', modes: 'obj?' } },
  'fight.start': { n: 'начало боя', f: {} },
  'fight.end': { n: 'конец боя', f: {} },
  'turn.start': { n: 'мой ход', f: {} },
  'turn.end': { n: 'ход окончен', f: {} },
  'time.pass': { n: 'прошло время вне боя', f: { min: 'int' } },
  // comp — id заклинания, для которого вещь служит компонентом с ценой (заклинание само найдёт её в сумке)
  'item.add': { n: 'взять вещь', f: { id: 'id?', n: 'int?', name: 'str?', comp: 'id?', base: 'id?', hid: 'bool?', price: 'num?' } },
  // находки (этап И2): how — rest (короткий отдых), spell («Опознание»), taste (пригубить зелье), detect («Обнаружение магии»: только волшебная или нет)
  'item.study': { n: 'изучить находку', f: { uid: 'str', how: 'str', as: 'id?', magic: 'bool?', rest: 'bool?', hd: 'int?', by: 'str?', via: 'str?', slot: 'int?', comp: 'str?' } },
  // какое заклинание записано на свитке (расходники, И8): круг заклинания должен быть кругом свитка
  'item.write': { n: 'записать заклинание на свиток', f: { uid: 'str', spell: 'id' } },
  'item.price': { n: 'цену назвал мастер', f: { uid: 'str', gp: 'num?' } },
  'item.sell': { n: 'продать', f: { uid: 'str', n: 'int?', gp: 'num?' } },
  // сколько штук теперь (1 и больше); меньше — часть выброшена, больше — докуплено или найдено
  'item.n': { n: 'сколько штук', f: { uid: 'str', n: 'int' } },
  // набор снаряжения разложить на вещи из него (contains)
  'item.unpack': { n: 'разобрать набор', f: { uid: 'str' } },
  'item.drop': { n: 'выбросить вещь', f: { uid: 'str', n: 'int?' } },
  'item.wear': { n: 'надеть или взять в руки', f: { uid: 'str', slot: 'str' } },
  'item.off': { n: 'снять', f: { uid: 'str' } },
  'item.attune': { n: 'настроиться на вещь', f: { uid: 'str', on: 'bool' } },
  // заряды вещи вручную (И4б): n больше 0 — потрачено (свойство вещи без кнопки), меньше 0 — вернулось (решил мастер)
  'item.charges': { n: 'заряды вещи', f: { uid: 'str', n: 'int' } },
  // проклятие (И9): curse — сработало или мастер объявил; uncurse — снято (how: spell «Снятие проклятия», wish «Исполнение желаний», dm — мастер)
  'item.curse': { n: 'на вещи проклятие', f: { uid: 'str' } },
  'item.uncurse': { n: 'проклятие снято', f: { uid: 'str', how: 'str?' } },
  'money.add': { n: 'деньги', f: { cp: 'int?', sp: 'int?', ep: 'int?', gp: 'int?', pp: 'int?' } },
  'form.enter': { n: 'принять облик', f: { creature: 'id', via: 'id' } },
  'form.leave': { n: 'вернуть свой облик', f: {} },
  // призванные (карта механик П1+П2, engine/core/summons.js). uid — призванный (s1, s2 …); pick — выборы существа
  'summon.add': { n: 'призвать', f: { creature: 'id?', n: 'int?', via: 'id', slot: 'int?', pick: 'obj?', opts: 'obj?' } },
  'summon.end': { n: 'призванный ушёл', f: { uid: 'str' } },
  'summon.hurt': { n: 'призванного ранили', f: { uid: 'str', n: 'int', type: 'dmg?' } },
  'summon.heal': { n: 'призванного вылечили', f: { uid: 'str', n: 'int' } },
  // off — снять состояние
  'summon.cond': { n: 'состояние призванного', f: { uid: 'str', id: 'cond', off: 'bool?' } },
  // mode: 'hit' (по умолчанию) — бросок атаки; 'dmg' — урон после попадания; 'crit' — урон крита; react — атака реакцией
  'summon.attack': { n: 'атака призванного', f: { uid: 'str', with: 'id', mode: 'str?', adv: 'int?', react: 'bool?', type: 'dmg?' } },
  'summon.use': { n: 'действие призванного', f: { uid: 'str', act: 'id', type: 'dmg?' } },
  // how — особый приказ (SUMMON_HOW): вместо своей атаки или бонусным действием
  'summon.order': { n: 'приказ призванному', f: { uid: 'str', how: 'str?' } },
  // скакун: сесть верхом (off — спешиться); верхом он ходит в ваш ход и только Рывок, Отход, Уклонение
  'summon.ride': { n: 'верхом на скакуне', f: { uid: 'str', off: 'bool?' } },
  // фамильяр: убрать в карманное измерение (off — позвать обратно); в бою действием
  'summon.away': { n: 'фамильяр в кармане', f: { uid: 'str', off: 'bool?' } },
  'summon.turn': { n: 'ход призванных со своей инициативой', f: { uid: 'str' } },
  // вышел из-под контроля (дьявол Адского зова: проверка Харизмы провалена); off — вернуть
  'summon.loose': { n: 'призванный вне контроля', f: { uid: 'str', off: 'bool?' } },
  'level.up': { n: 'новый уровень', f: { entry: 'obj' } },
  'level.down': { n: 'отменить последний уровень', f: {} },
  'insp.set': { n: 'вдохновение', f: { n: 'int' } },
  // правило мастера: opt — необязательное правило (OPTIONAL: черты, мультикласс…), rule — домашнее (HOUSE_RULES); on — включить или выключить
  'house.set': { n: 'правило мастера', f: { opt: 'str?', rule: 'str?', on: 'bool' } },
  // k — поле характера (ABOUT: traits, ideals, bonds, flaws), v — текст игрока; пустой текст стирает поле
  'who.about': { n: 'записать характер героя', f: { k: 'str', v: 'str' } },
  'mode.set': { n: 'выбрать режим (фаза луны …)', f: { mode: 'id', opt: 'id' } },
  // how: 'd20' (по умолчанию) — мастер попросил к20 после заклинания чародея, «1» — таблица; 'table' — сразу таблица
  // (мастер вернул «Поток хаоса» волной). Бросок решает всё сам; выбор нужен только при «Контролируемом хаосе».
  surge: { n: 'волна дикой магии: мастер попросил бросок', f: { how: 'str?' } },
  // roll — какое из выпавших на к100 взять (state.surge); opts — чего не хватало строке (сколько существ)
  'surge.pick': { n: 'волна дикой магии: выбрать бросок и доиграть строку', f: { roll: 'int', opts: 'obj?' } },
  // книга заклинаний (волшебник): переписать заклинание 1+ круга списка класса — 50 зм и 2 часа за круг (Знаток школы — вдвое меньше).
  // scroll — со свитка: ядро бросает Интеллект (Магия) Сл 10 + круг, свиток пропадает при любом исходе; free — без золота (слово мастера)
  // uid — свиток из сумки с этим заклинанием: переписывание со свитка, свиток уходит сам
  'book.copy': { n: 'переписать заклинание в книгу', f: { spell: 'id', cls: 'id?', scroll: 'bool?', free: 'bool?', uid: 'str?' } },
  // цели боя (тред Б3): только имя и «упал», хитов врагов ядро не ведёт. foe — id цели (f1, f2 …)
  'foe.add': { n: 'новая цель боя одним нажатием («Враг 1»)', f: { n: 'str?' } },
  'foe.name': { n: 'назвать цель по-своему', f: { foe: 'str', n: 'str' } },
  // up — цель снова на ногах (ошибка, её вылечили)
  'foe.down': { n: 'у цели 0 хитов (сказал мастер)', f: { foe: 'str', up: 'bool?' } },
  'foe.off': { n: 'цель ушла из боя', f: { foe: 'str' } },
  // id — действующий эффект на цели (Сглаз, Метка охотника); foe — новая цель или 'new'
  'mark.move': { n: 'перенести метку на новую цель', f: { id: 'id', foe: 'str' } },
  undo: { n: 'отменить последнее действие', f: {} },
};

/**
 * События: что ядро сообщает живой панели после команды. Живая панель отвечает телами (план 4.3).
 * @type {Record<string,{n:string, f:Record<string,string>}>}
 */
export const EVENTS = {
  // dice: [{d: грани, v: выпало, off?: не в счёт (меньший при преимуществе)}]; id — номер в журнале бросков (для переброса);
  // of — чей бросок (заклинание, оружие, навык); re — это переброс броска id; fail — провал сам по правилам; ok — успех против Сл.
  roll: { n: 'брошены кости', f: { kind: 'str', dice: 'list', mod: 'int', total: 'int', adv: 'int?', crit: 'bool?', fumble: 'bool?', tags: 'list?', id: 'str?', of: 'str?', re: 'bool?', fail: 'bool?', ok: 'bool?', dc: 'int?' } },
  'hp.hit': { n: 'получен урон', f: { n: 'int', type: 'dmg?', crit: 'bool?', res: 'str?' } },
  'hp.heal': { n: 'хиты восстановлены', f: { n: 'int' } },
  'hp.temp': { n: 'временные хиты', f: { n: 'int' } },
  'hp.zero': { n: 'хиты упали до 0', f: {} },
  'death.save': { n: 'спасбросок от смерти', f: { ok: 'bool', v: 'int' } },
  'death.stable': { n: 'стабилизирован', f: {} },
  'death.dead': { n: 'смерть', f: {} },
  'slot.spend': { n: 'потрачена ячейка', f: { lvl: 'int', extra: 'bool?' } },
  'slot.gain': { n: 'ячейка вернулась или создана', f: { lvl: 'int', extra: 'bool?' } },
  'res.spend': { n: 'потрачен ресурс', f: { res: 'id', n: 'int' } },
  'res.gain': { n: 'ресурс вернулся', f: { res: 'id', n: 'int' } },
  cast: { n: 'наложено заклинание', f: { spell: 'id', slot: 'int', school: 'str', type: 'dmg?' } },
  'conc.start': { n: 'началась концентрация', f: { id: 'id' } },
  'conc.check': { n: 'проверка концентрации', f: { dc: 'int', ok: 'bool' } },
  'conc.break': { n: 'концентрация прервана', f: { id: 'id' } },
  'act.on': { n: 'начал действовать эффект', f: { id: 'id' } },
  'act.off': { n: 'эффект закончился', f: { id: 'id' } },
  'cond.on': { n: 'состояние наложено', f: { id: 'cond' } },
  'cond.off': { n: 'состояние снято', f: { id: 'cond' } },
  exh: { n: 'истощение', f: { n: 'int' } },
  rest: { n: 'отдых', f: { kind: 'str' } },
  level: { n: 'новый уровень', f: { to: 'int', cls: 'id' } },
  'item.on': { n: 'вещь надета', f: { uid: 'str', slot: 'str' } },
  'item.off': { n: 'вещь снята', f: { uid: 'str' } },
  'form.in': { n: 'принят облик', f: { creature: 'id' } },
  'form.out': { n: 'свой облик', f: { over: 'int?' } },
  'summon.in': { n: 'призван', f: { uid: 'str', creature: 'id' } },
  // why: 'zero' — 0 хитов, 'spell' — кончилось заклинание или умение, 'gone' — отпустили
  'summon.out': { n: 'призванный ушёл', f: { uid: 'str', why: 'str?' } },
  // n — на сколько изменились хиты (урон со знаком минус), cur — сколько стало; res — imm | res | vuln
  'summon.hp': { n: 'хиты призванного', f: { uid: 'str', n: 'int', cur: 'int', res: 'str?' } },
  'summon.cond': { n: 'состояние призванного', f: { uid: 'str', id: 'cond', on: 'bool' } },
  'summon.order': { n: 'приказ призванному', f: { uid: 'str', how: 'str?' } },
  'summon.ride': { n: 'верхом на скакуне', f: { uid: 'str', on: 'bool' } },
  'summon.away': { n: 'фамильяр в кармане', f: { uid: 'str', on: 'bool' } },
  // фамильяр передал заклинание касанием (spell — какое)
  'summon.touch': { n: 'заклинание через фамильяра', f: { uid: 'str', spell: 'id' } },
  'summon.turn': { n: 'ход призванных', f: { uid: 'str' } },
  'summon.loose': { n: 'призванный вне контроля', f: { uid: 'str', on: 'bool' } },
  turn: { n: 'ход', f: { phase: 'str', round: 'int?' } },
  // roll — выпавшее на к100, row — строка таблицы (id умения-строки), more — сколько ещё ждёт выбора (Контролируемый хаос)
  surge: { n: 'волна дикой магии', f: { roll: 'int', row: 'id?', wait: 'bool?' } },
  use: { n: 'использовано умение', f: { act: 'id' } },
  mode: { n: 'выбран режим', f: { mode: 'id', opt: 'id' } },
  'item.add': { n: 'вещь взята', f: { uid: 'str' } },
  'item.drop': { n: 'вещь выброшена', f: { uid: 'str', n: 'int' } },
  'item.spend': { n: 'вещь израсходована (компонент, зелье)', f: { uid: 'str', n: 'int' } },
  'item.attune': { n: 'настройка на вещь', f: { uid: 'str', on: 'bool' } },
  'item.study': { n: 'находка изучена', f: { uid: 'str', how: 'str', magic: 'bool?' } },
  'item.write': { n: 'заклинание записано на свиток', f: { uid: 'str', spell: 'id' } },
  'item.price': { n: 'цена записана', f: { uid: 'str' } },
  // cp — сколько получено всего, в медяках (деньги отдельным событием money)
  'item.sell': { n: 'вещь продана', f: { uid: 'str', n: 'int', cp: 'int' } },
  'charge.spend': { n: 'потрачены заряды вещи', f: { uid: 'str', n: 'int' } },
  'charge.gain': { n: 'заряды вещи вернулись', f: { uid: 'str', n: 'int' } },
  // последний заряд потрачен, к20: вещь исчезла (gone) или стала другой вещью (into: её id)
  'item.gone': { n: 'вещь исчезла', f: { uid: 'str' } },
  'item.into': { n: 'вещь стала другой', f: { uid: 'str', id: 'id' } },
  'item.curse': { n: 'проклятие вещи сработало', f: { uid: 'str' } },
  'item.uncurse': { n: 'проклятие вещи снято', f: { uid: 'str', how: 'str' } },
  money: { n: 'деньги изменились', f: { cp: 'int?', sp: 'int?', ep: 'int?', gp: 'int?', pp: 'int?' } },
  cost: { n: 'потрачено время хода', f: { what: 'str' } },
  insp: { n: 'вдохновение', f: { n: 'int' } },
  'who.about': { n: 'характер записан', f: { k: 'str' } },
  house: { n: 'правило мастера изменено', f: { k: 'str', on: 'bool' } },
  time: { n: 'прошло время', f: { s: 'int' } },
  // ok — записано (со свитка проверка может не удаться); gp — сколько золота ушло; h — часов работы
  'book.copy': { n: 'заклинание переписано в книгу', f: { spell: 'id', ok: 'bool', gp: 'int', h: 'int' } },
  'foe.add': { n: 'новая цель боя', f: { foe: 'str', n: 'str' } },
  'foe.name': { n: 'цель названа', f: { foe: 'str', n: 'str' } },
  'foe.down': { n: 'у цели 0 хитов', f: { foe: 'str', up: 'bool?' } },
  'foe.off': { n: 'цель ушла из боя', f: { foe: 'str' } },
  mark: { n: 'отметка легла на цель (наложена или перенесена)', f: { id: 'id', foe: 'str' } },
  undo: { n: 'действие отменено', f: {} },
};

/**
 * Общие действия в бою (PHB, глава 9 «Бой», «Действия в бою»): есть у любого героя, в правилах классов не пишутся.
 * Запись — как Act; эффект кладётся в state.act с src: 'basic'.
 * @type {Array<{id:string, n:string, cost:string, eff?:any, hook?:string, note?:string}>}
 */
/** Как ходит призванный (Summon.turn): after-me — сразу после вас; own-init — своя инициатива; my-turn — в ваш ход. */
export const SUMMON_TURNS = { 'after-me': 'сразу после вас', 'own-init': 'своя инициатива', 'my-turn': 'в ваш ход' };
/** Чего стоит приказ призванному (Summon.order): без приказа он только уклоняется. */
export const SUMMON_ORDERS = { none: 'слушается сам', bonus: 'приказ бонусным действием', action: 'приказ действием' };
/** Особые призванные (Summon.kind): у каждого свои правила в ядре (engine/core/summons.js). */
export const SUMMON_KINDS = {
  familiar: 'фамильяр: сам не атакует, передаёт заклинания касанием, прячется в карман',
  steed: 'скакун: на нём можно ехать верхом',
  companion: 'спутник класса',
};
/** Как отдан приказ (summon.order how): forgo — вместо одной своей атаки; bonus — бонусным действием (Исключительная дрессировка, Наделение повелителя цепи). */
export const SUMMON_HOW = { forgo: 'вместо одной своей атаки', bonus: 'бонусным действием' };

export const BASIC_ACTS = [
  { id: 'dodge', n: 'Уклонение', cost: 'action', eff: { dur: '1 round', end: 'turn-start', mods: [{ k: 'dis.attacked' }, { k: 'adv.save-dex' }] }, note: 'если видите атакующего; пропадает, если недееспособны или скорость 0' },
  { id: 'dash', n: 'Рывок', cost: 'action', eff: { dur: '1 round', end: 'turn-end', mods: [{ k: 'speed.mul', v: 2 }] }, note: 'ещё столько же перемещения в этот ход' },
  { id: 'disengage', n: 'Отход', cost: 'action', eff: { dur: '1 round', end: 'turn-end' }, note: 'ваше перемещение не провоцирует атак до конца хода' },
  { id: 'help', n: 'Помощь', cost: 'action', note: 'союзник с преимуществом на проверку или первую атаку' },
  { id: 'hide', n: 'Засада', cost: 'action', note: 'проверка Ловкости (Скрытность)' },
  { id: 'ready', n: 'Подготовка', cost: 'action', note: 'действие реакцией по условию; заклинание держит концентрацию' },
  { id: 'search', n: 'Поиск', cost: 'action', note: 'проверка Мудрости (Восприятие) или Интеллекта (Анализ)' },
  { id: 'use-object', n: 'Использование предмета', cost: 'action' },
  { id: 'escape', n: 'Высвободиться из захвата', cost: 'action', hook: 'escape-grapple', note: 'Сила (Атлетика) или Ловкость (Акробатика) против Силы (Атлетики) схватившего; при ничьей захват держится' },
];
