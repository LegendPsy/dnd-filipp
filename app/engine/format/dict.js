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
  investigation: { ab: 'int', n: 'Анализ' },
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
  'adv-g': { n: 'Проклятие Страда', en: 'Curse of Strahd' }, // приключение мастера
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
export const RECHARGE = ['short', 'long', 'dawn', 'dusk', 'turn', 'each-turn', 'round', 'init', 'rage', 'never'];
/** @type {Record<string,string>} */
export const RECHARGE_NAMES = {
  short: 'Короткий или продолжительный отдых', long: 'Продолжительный отдых', dawn: 'Рассвет', dusk: 'Закат',
  turn: 'Начало вашего хода', 'each-turn': 'Каждый ход, свой и чужой (раз в ход)', round: 'Каждый раунд', init: 'Бросок инициативы', rage: 'Новая Ярость', never: 'Не возвращается',
};

/** Формы области. */
export const AREAS = ['sphere', 'cube', 'cone', 'line', 'cylinder', 'square', 'wall', 'emanation'];

/** Дальность словом (числом пишутся футы, '1 mi' мили). */
export const RANGES = ['self', 'touch', 'sight', 'unlimited', 'special'];

/** Виды атаки. */
export const ATTACKS = ['melee-weapon', 'ranged-weapon', 'melee-spell', 'ranged-spell'];

/** Куда надевается вещь. */
export const EQ_SLOTS = ['armor', 'shield', 'main', 'off', 'both', 'head', 'neck', 'cloak', 'belt', 'hands', 'wrists', 'feet', 'ring1', 'ring2', 'worn'];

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
  'starry-switch': 'Мерцающие созвездия: Звёздный облик меняет созвездие, а время идёт дальше',
  'divination-slot': 'Эксперт прорицания: вернуть потраченную ячейку ниже круга прорицания, не выше 5',
  'refuel-slot': 'Вернуть одну потраченную ячейку не выше 3 круга (Кольцо восполнения заклинаний изобретателя)',
  'recover-slots': 'Возврат ячеек после короткого отдыха: сумма кругов до половины уровня класса (вверх), не выше 5 круга (Естественное восстановление, Магическое восстановление)',
  'absorb-elements': 'Поглощение стихий: сопротивление виду урона, на который сработала реакция, и кости этого вида к первой рукопашной атаке',
  'add-to-roll': 'кость умения прибавляется к уже сделанному броску к20 из журнала (opts.roll) или к чужому броску словами: Любимчик богов, Подчинение удачи',
  'spell-bombardment': 'Разрушительные заклинания: на кости урона заклинания выпал максимум — ещё одна такая кость к урону',
  'max-roll': 'после броска урона: броски урона вида из условия (type:) становятся наибольшими (Разрушительный гнев)',
  'add-die': 'после броска урона или лечения заклинания: кость умения (roll) прибавляется к этому броску, к одному броску один раз',
  'extra-dmg': 'после урона заклинания: лишний урон умения (dmg) той же цели, раз в ход (Всплеск мощи, Сокрушительная волна)',
  'grim-harvest': 'Мрачная жатва: заклинание 1 круга и выше убило существо — хиты 2 × круг, некромантия — 3 × круг',
  'regain-slot': 'вернуть самую младшую потраченную ячейку заклинаний (строка волны дикой магии)',
  'regain-points': 'вернуть все потраченные единицы чародейства (строка волны дикой магии)',
  'extra-action': 'ещё одно действие прямо сейчас (строка волны дикой магии)',
  'res-dmg': 'реакцией сопротивление этому урону (отмечается вместе с уроном: Спектральная защита, Растворение в рое)',
  'regain-one': 'вернуть одну потраченную единицу своего запаса (Псионическая сила: кость псионической энергии)',
  'overchannel': 'Перегрузка: урон заклинания по максимуму; со второго раза до долгого отдыха — некротический урон себе (2к12 за круг, потом на 1к12 больше)',
  'arcane-ward': 'Магическая защита (школа Ограждения): создать с полными хитами, подзарядить заклинанием ограждения (+2 за круг), принять урон на себя (и за союзника — Проекция защиты)',
  portent: 'Знамение (школа Прорицания): после продолжительного отдыха бросить к20 заранее (state.dice.portent), потом заменить бросок одним из чисел',
  'item-slot': 'Жемчужина силы и похожие вещи: вернуть одну потраченную ячейку; за ячейку 4 круга и выше приходит ячейка 3 круга; opts.slot — какой круг потрачен',
  'blazing-revival': 'Пылающее возрождение: дух дикого огня отдаёт себя — уходит с 0 хитов (эффект «Дух дикого огня» кончается)',
  'harness-divine-power': 'Обуздание божественной силы (жрец, «Котёл Таши»): вернуть одну потраченную ячейку круга не выше половины бонуса мастерства (вверх); opts.slot — какой круг',
  'pact-restore': 'Таинственный мастер (колдун 20 уровня): за минуту вернуть все потраченные ячейки магии договора; раз до продолжительного отдыха',
  'escape-grapple': 'Высвободиться из захвата: Атлетика или Акробатика против Атлетики схватившего; ничья — захват держится',
  'reroll-fail': 'перебросить проваленный к20 (Упорный, Алмазная душа, Волшебное указание): экран предлагает переброс под броском, сам переброс — reroll {via}',
  'new-attack': 'после промаха умение даёт ещё одну атаку (Странствующая стрела, Охотничья ярость): цена тратится сейчас, экран открывает новый бросок атаки',
  lucky: 'Везунчик: очко удачи — ещё один к20 к своему броску из журнала (opts.roll), берётся лучший',
  'roll-pass': 'проваленный спасбросок из журнала (opts.roll) становится успешным (Кольцо уклонения, Легендарное сопротивление)',
  'roll-twenty': 'Удача плута: к20 проваленной проверки из журнала (opts.roll) считается 20; промах становится попаданием',
  contest: 'Захват или толчок: Атлетика против Атлетики или Акробатики цели (opts.vs — её итог, говорит мастер); ничья — не вышло; базовые — вместо одной атаки действия Атака',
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
  ['ac.natural', 'calc', 'природный доспех: способ считать КД и без доспеха, и в доспехе, который даёт меньше (людоящер)'],
  ['ac.armor.none', 'flag', 'надетый доспех не меняет КД (панцирь тортла)'],
  ['ac.min', 'max', 'КД не ниже'],
  ['hp.max', 'add', 'прибавка к максимуму хитов'],
  ['hp.max.mul', 'mul', 'множитель максимума хитов'],
  ['speed.<move>', 'max', 'скорость не меньше'],
  ['speed.<move>.add', 'add', 'прибавка к скорости'],
  ['speed.mul', 'mul', 'множитель всех скоростей'],
  ['speed.only.<move>', 'max', 'передвигается только так и с этой скоростью (Газообразная форма: полёт 10)'],
  ['hover', 'flag', 'может парить'],
  ['size', 'max', 'размер (на ступень больше: 1)'],
  ['save.<ab>', 'add', 'прибавка к спасброску'],
  ['save.all', 'add', 'прибавка ко всем спасброскам'],
  ['save.death', 'add', 'прибавка только к спасброскам от смерти (камень Йоун жизненной силы)'],
  ['save.prof.<ab>', 'flag', 'владение спасброском'],
  ['save.fail.<ab>', 'flag', 'спасбросок проваливается сам'],
  ['check.fail', 'flag', 'проверка проваливается сама (с условием: какие проверки — sense:sight, sense:hear)'],
  ['check.<ab>', 'add', 'прибавка к проверкам характеристики'],
  ['check.all', 'add', 'прибавка ко всем проверкам'],
  ['check.half', 'flag', 'половина бонуса мастерства к проверкам без владения (вниз)'],
  ['check.half.up.<ab>', 'flag', 'половина бонуса мастерства (вверх) к проверкам без владения'],
  ['check.exp.<ab>', 'flag', 'двойной бонус мастерства к проверкам характеристики'],
  ['skill.<skill>', 'add', 'прибавка к навыку'],
  ['skill.prof.<skill>', 'flag', 'владение навыком'],
  ['skill.exp.<skill>', 'flag', 'компетентность: двойной бонус мастерства'],
  ['skill.or.<skill>', 'flag', 'владение навыком, а если оно уже есть — +1 к его проверкам (камни Йоун знаний)'],
  ['pb.add', 'add', 'прибавка к бонусу мастерства (камень Йоун мастерства)'],
  ['passive.<skill>', 'add', 'прибавка к пассивному значению навыка'],
  ['init', 'add', 'прибавка к инициативе'],
  ['roll.min.<roll>', 'max', 'выпавшее на к20 ниже числа считается этим числом'],
  ['total.min.<roll>', 'max', 'итог броска к20 (с бонусом) не меньше числа (Неукротимая мощь: значение Силы)'],
  ['exh.short', 'add', 'короткий отдых снимает столько ступеней истощения (Неутомимый следопыта)'],
  ['adv.<roll>', 'flag', 'преимущество'],
  ['dis.<roll>', 'flag', 'помеха'],
  ['luck.<roll>', 'flag', 'ещё один к20 к броску, берётся наибольший из всех (Везунчик, включённый до броска)'],
  ['fate.<roll>', 'flag', 'к20 броска заменён заранее брошенным числом (Знамение на свой бросок; число в state.act opts.v)'],
  ['noadv.<roll>', 'flag', 'бросок не может быть с преимуществом (по вам: noadv.attacked)'],
  ['atk.<atk>', 'add', 'прибавка к броску атаки'],
  ['dmg.<atk>', 'add', 'прибавка к урону'],
  ['spell.range', 'max', 'дальность заклинания не меньше (футы): Таинственное копьё'],
  ['conc.keep', 'flag', 'урон не прерывает концентрацию (if school: или spell: — на каком заклинании)'],
  ['save.half.cantrip', 'flag', 'успешный спасбросок от вашего заговора с уроном — половина урона (Мощный заговор)'],
  ['dmg.dice.<atk>', 'add', 'лишняя кость урона'],
  ['atk.magic', 'flag', 'атаки считаются магическими (против сопротивления немагическим)'],
  ['crit.range', 'min', 'критическое попадание с этого числа на к20'],
  ['crit.dice', 'add', 'лишние кости оружия при критическом попадании'],
  ['attacks', 'max', 'сколько атак за действие Атака'],
  ['dmg.reroll', 'max', 'перебросить кости урона с выпавшим не больше числа'],
  ['power.attack', 'flag', 'перед атакой можно взять −5 к броску ради +10 к урону при попадании (Мастер большого оружия, Меткий стрелок)'],
  ['dmg.savage', 'flag', 'раз в ход перебросить кости урона оружия и взять любой итог (Дикий атакующий)'],
  ['ac.dex.medium', 'max', 'сколько Ловкости идёт в КД в среднем доспехе (Мастер средних доспехов: 3)'],
  ['stealth.armor.medium', 'flag', 'средний доспех не даёт помехи на Скрытность'],
  ['stealth.armor', 'flag', 'доспех не даёт помехи на Скрытность (мифрил)'],
  ['armor.str.none', 'flag', 'у доспеха нет требования Силы (мифрил)'],
  ['hd.heal.mul', 'mul', 'множитель хитов от кости хитов (медальон затягивающихся ран: 2)'],
  ['zero.awake', 'flag', '0 хитов не лишает сознания (Ярость превыше смерти, Стойкость перед смертью)'],
  ['zero.hold', 'flag', 'от проваленных спасбросков от смерти умирают, только когда условие кончится (Ярость превыше смерти)'],
  ['spell.two', 'flag', 'заклинание на одну цель можно направить на две цели в 5 футах друг от друга (Жнец)'],
  ['death.stable.auto', 'flag', 'умирая, в начале своего хода стабилизируется сам (медальон затягивающихся ран)'],
  ['cover.ignore', 'flag', 'атака не замечает укрытия на половину и на три четверти (Меткий стрелок, Меткие заклинания)'],
  ['dmg.die.min', 'max', 'кость урона ниже числа считается этим числом'],
  ['dmg.taken', 'add', 'прибавка к полученному урону (минус — урон меньше)'],
  ['dmg.offhand.mod', 'flag', 'к урону второй рукой прибавляется модификатор характеристики'],
  ['improvised.prof', 'flag', 'владение импровизированным оружием (Драчун): бонус мастерства к броску подручным и брошенной без «метательного» вещью'],
  ['twf.heavy', 'flag', 'бой двумя оружиями и не лёгким одноручным рукопашным оружием (Использование двух оружий)'],
  ['weapon.ab', 'calc', 'модификатор для атак и урона рукопашным оружием (берётся лучший)'],
  ['weapon.ab.ranged', 'calc', 'то же для выстрелов и метания оружия'],
  ['weapon.die', 'max', 'кость урона оружия не меньше (к8: 8)'],
  ['unarmed.die', 'max', 'кость урона безоружного удара (к6: 6); без неё урон 1 + Сила'],
  ['unarmed.type.<dmg>', 'flag', 'безоружный удар наносит урон этого вида (когти, рога, укус рас)'],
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
  ['sense.<sense>.or', 'add', 'чувство на столько футов, а если оно уже есть — прибавка к его дальности (очки ночи)'],
  ['sense.<sense>.else', 'add', 'ещё столько футов, только если чувства не было (вместе с .or: «60 футов, а если есть — +30»)'],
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
  ['uses.<res>', 'add', 'лишние использования умения до отдыха (бесконечный гримуар: Магическое восстановление)'],
  ['prep.<var>', 'add', 'подготовить на столько заклинаний класса больше (prep.wizard — бесконечный гримуар)'],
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
  act: ['action', 'bonus', 'reaction', 'move', 'speech', 'cast', 'conc', 'opportunity', 'attack', 'item'],
  rest: ['short', 'long', 'dawn', 'turn', 'init', 'init-empty', 'short-empty', 'long-empty', 'long-set'],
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
  wield: { kind: 'core', values: ['melee', 'ranged', 'one', 'two', 'dual', 'none'], n: 'что в руках (dual — рукопашное оружие в каждой руке)' },
  weapon: { kind: 'core', values: WEAPON_PROPS, n: 'свойство оружия этой атаки' },
  atk: { kind: 'core', values: ['melee', 'ranged', 'weapon', 'spell', 'unarmed', 'throw'], n: 'вид этой атаки (throw — метнули рукопашное оружие)' },
  ab: { kind: 'core', values: [...ABILITIES], n: 'характеристика этого броска' },
  spell: { kind: 'core', values: null, n: 'это заклинание (spell:id — именно это заклинание)' },
  cls: { kind: 'core', values: 'any', n: 'заклинание этого класса' },
  lvl: { kind: 'core', values: 'any', n: 'круг заклинания не ниже (lvl:1)' },
  cantrip: { kind: 'core', values: null, n: 'заклинание — заговор (круг 0)' },
  school: { kind: 'core', values: Object.keys(SCHOOLS), n: 'школа заклинания' },
  type: { kind: 'core', values: Object.keys(DAMAGE), n: 'вид урона этого броска' },
  prof: { kind: 'core', values: null, n: 'бросок с владением' },
  act: { kind: 'core', values: 'any', n: 'действует эффект (id)' },
  have: { kind: 'core', values: 'any', n: 'в запасе, который копят, есть хоть один (have:soul-trinkets)' },
  cond: { kind: 'core', values: Object.keys(CONDITIONS), n: 'есть состояние' },
  form: { kind: 'core', values: ['wild', 'poly', 'shape'], n: 'в чужом теле: Дикий облик, Превращение, Изменение формы (rules/<год>/forms.js)' },
  own: { kind: 'core', values: 'any', n: 'есть умение или вариант (own:pact-of-the-blade)' },
  race: { kind: 'core', values: 'any', n: 'раса героя (race:dwarf) или её разновидность (race:dwarf-mark-of-warding)' },
  conc: { kind: 'core', values: null, n: 'держит концентрацию' },
  hp: { kind: 'core', values: ['half', 'zero'], n: 'хиты не больше половины / ноль' },
  mode: { kind: 'core', values: 'any', n: 'режим=вариант (mode:lunar-phase=full)' },
  turn: { kind: 'core', values: ['own', 'other'], n: 'в свой ход / в чужой' },
  see: { kind: 'core', values: Object.keys(CONDITIONS), n: 'источник состояния в поле зрения (state.cond[].far не стоит)' },
  has: { kind: 'core', values: ['save', 'atk', 'dmg', 'heal', 'conc', 'touch', 'range', 'dur', 'vs', 'one-target'], n: 'у заклинания есть …' },
  time: { kind: 'core', values: TIMES, n: 'время накладывания заклинания' },
  magic: { kind: 'core', values: null, n: 'атака волшебным оружием (вещь волшебная или стала ею)' },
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
  'no-conc': 'без концентрации, длительность тогда v',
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
  starry: 'звёздный облик', teleport: 'перемещение', light: 'свет', darkness: 'тьма', summon: 'призыв', heal: 'лечение',
  sound: 'звуковое', concentration: 'концентрация', grapple: 'захват', alcohol: 'алкоголь',
  'magic-missile': 'заклинание «Волшебная стрела»',
  illusion: 'иллюзии', paralyzed: 'состояние «парализованный»', stonework: 'каменная работа', forgery: 'подделки',
  'weapon-attack': 'атаки оружием',
  infusion: 'вливание изобретателя: вещь с ним — волшебная; одновременно не больше столбца «Вещи с вливанием»',
  tinkering: 'Магический мастеровой изобретателя: свойство крошечного предмета',
  chosen: 'существо, выбранное заклинанием',
  'not-caster': 'любое существо, кроме того, кто наложил на вас заклинание (Вызов на дуэль)',
  blinded: 'ослепление', deafened: 'глухота', stunned: 'ошеломление',
  dying: 'существо с 0 хитов',
  slain: 'существо убито этим заклинанием (не конструкт и не нежить)',
  sleep: 'сон любым способом (Облик луны колдуна)',
  cursed: 'цель вашего проклятия (Проклятие Ведьмовского клинка)',
  'magic-plants': 'растения, созданные или изменённые магией, чтобы мешать движению (Опутывание)',
  'favored-enemy': 'ваш избранный враг (следопыт: Избранный враг или Предпочтительный противник)',
  opportunity: 'провоцированная атака',
  prey: 'цель «Добычи убийцы» (Убийца чудовищ)',
  large: 'существо Большого размера и крупнее',
  bigger: 'существо крупнее вас (Разъярённая мелкота гоблина)',
  'not-acted': 'существо, которое ещё не сделало ход в этом бою (Ликвидация плута)',
  surprised: 'существо, застигнутое врасплох',
  impostor: 'существо, заподозрившее подражание (Самозванец плута)',
  lie: 'понять, лжёт ли существо (Слух на обман)',
  lift: 'толкать, тянуть, поднимать или ломать предметы (Аспект медведя)',
  visible: 'эффект, который вы видите: ловушки, заклинания (Чувство опасности варвара)',
  'unmounted-smaller': 'пешее существо меньше вашего скакуна, а вы верхом (Верховой боец)',
  // слова волшебных вещей (И13)
  'turn-undead': 'изгнание нежити', gas: 'вредные газы и пары (Облако смерти, вдыхаемые яды, дыхание некоторых драконов)',
  breath: 'оружие дыхания драконов', climb: 'лазание', swim: 'плавание', escape: 'вырваться, пока вы опутаны',
  lockpick: 'вскрыть замок', 'move-silent': 'двигаться бесшумно', hide: 'спрятаться (капюшон плаща накинут)',
  'spell-me': 'заклинание, нацеленное только на вас (не по площади)', restrained: 'состояние «опутанный»',
  falling: 'урон от падения', geo: 'местности и места: проверки о них', ranged: 'дальнобойные атаки',
  // слова волшебных вещей (И15)
  divination: 'магия прорицания: вас не найти и не подсмотреть', crit: 'критические попадания (становятся обычными)',
  'magic-slow': 'магическое замедление и опутывание; под водой без помех движению и атакам',
  airless: 'безвоздушное место: дышите без воздуха', 'half-none': 'урон «при успехе половина»: при успехе урона нет',
  'mind-read': 'чтение мыслей', damage: 'эффекты, наносящие урон',
  // слова преимущества от вещей (adv.js)
  'dragon-fear': 'Жуткое присутствие дракона', 'dragon-spell': 'заклинания драконов', dwarf: 'общение с дварфами',
  'object-info': 'узнать сведения о существе или предмете, который вы видите', 'hidden-door': 'найти потайные двери и тропы',
  'air-elemental': 'элементаль Плана Воздуха', 'earth-elemental': 'элементаль Плана Земли', 'fire-elemental': 'элементаль Плана Огня',
  'water-elemental': 'элементаль Плана Воды', underwater: 'вы под водой', 'black-dragon': 'чёрный дракон',
  'soul-thp': 'держатся временные хиты от поглощённой мечом души', bloodseeker: 'стреляете боеприпасом кровавого искателя по существу, у которого не все хиты',
  camouflage: 'ваши цвета подобраны под окружение', plants: 'повлиять на поведение и настрой растений', 'forced-move': 'эффект заставляет вас сдвинуться',
  'candle-align': 'вы в свете свечи, и ваше мировоззрение совпадает с её', 'item-spell': 'концентрация на заклинании, наложенном этой вещью',
  feint: 'цель вашего финта', good: 'доброе существо', evil: 'злое существо', 'not-evil': 'не злое существо', human: 'человек',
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
  'temp-out': 'ваши временные хиты кончились (Симбиотическая сущность)',
  'wild-shape': 'вы снова применили Дикий облик (Симбиотическая сущность)',
  'rest-end': 'отдых закончился, короткий или продолжительный (Очаг лунного света)',
  'fail-save': 'вы провалили спасбросок',
  'fail-conc': 'вы провалили спасбросок Телосложения на концентрацию',
  save: 'существо заставляет вас сделать спасбросок (до броска)',
  'fail-check': 'вы провалили проверку характеристики',
  check: 'вы бросили проверку характеристики (итог ещё не объявлен)',
  miss: 'вы промахнулись атакой',
  'spell-miss': 'вы промахнулись атакой заклинанием',
  crit: 'вы попали критически',
  'see-cast': 'вы видите, как существо накладывает заклинание',
  fall: 'вы или существо падает',
  cast: 'вы наложили заклинание',
  harm: 'вы нанесли урон или вынудили существо к спасброску',
  'cast-foe': 'вы наложили заклинание, которое касается врага',
  'cast-dmg': 'ваше заклинание наносит урон',
  'dmg-roll': 'вы бросаете урон заклинания',
  'cast-save': 'вы наложили заклинание, от которого делают спасбросок',
  'heal-roll': 'бросок лечения заклинанием рядом с вами',
  'my-dmg': 'вы бросили урон (оружием или заклинанием)',
  'my-heal': 'вы бросили лечение своим заклинанием',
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
  unconscious: 'вы потеряли сознание (сон, ноль хитов)',
  incapacitated: 'вы стали недееспособны',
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
  'save.<х-ка>': 'бонус спасброска героя этой характеристикой (эхо Рыцаря эха спасается как вы)',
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
  'roll.check': { n: 'проверка характеристики или навыка', f: { ab: 'ab', skill: 'skill?', tags: 'list?', adv: 'int?', insp: 'bool?', sense: 'str?', yes: 'list?' } },
  'roll.save': { n: 'спасбросок', f: { ab: 'ab', tags: 'list?', adv: 'int?', dc: 'int?', insp: 'bool?', yes: 'list?' } },
  'roll.init': { n: 'инициатива', f: { adv: 'int?', insp: 'bool?', yes: 'list?' } },
  'roll.death': { n: 'спасбросок от смерти', f: { adv: 'int?', insp: 'bool?', yes: 'list?' } },
  'roll.free': { n: 'просто бросок костей', f: { dice: 'str' } },
  // mode: 'hit' (по умолчанию) — бросок атаки; 'dmg' — урон после попадания; 'crit' — урон критического попадания.
  // slot и type — для урона заклинания с атакой: каким кругом наложено, какой вид урона выбран.
  // meta — только ['empowered'] при броске урона заклинания с атакой (Усиленное заклинание).
  // foe — по какой цели боя (state.foes): отметки на ней (Сглаз, Клятва вражды) прибавляются сами.
  // ray — бросок следующего луча заклинания, наложенного «по одному» (cast {one: true}): цена уже заплачена.
  // rays — урон нескольких попавших лучей одним шагом (mode 'dmg'): по элементу на луч, true — крит этого луча;
  //   выбранные добавки и прибавка «раз за заклинание» (Родство со стихией) идут к первому лучу, то, что срабатывает
  //   само (Сглаз), — к каждому; out.rays — урон каждого. from — номер первого луча шага (урон по очереди: 1, 2…).
  // power — −5 к атаке и +10 к урону (строка атаки с power: Мастер большого оружия, Меткий стрелок); ставится и в бросок, и в урон.
  // savage — раз в ход кости урона оружия бросаются дважды, берётся больший итог (строка с savage: Дикий атакующий).
  attack: { n: 'атака оружием, заклинанием или существом; add — добавки после попадания [{act, opts?}]', f: { with: 'id', mode: 'str?', adv: 'int?', tags: 'list?', slot: 'int?', type: 'dmg?', insp: 'bool?', vs: 'str?', meta: 'ids?', add: 'list?', foe: 'str?', ray: 'bool?', rays: 'list?', from: 'int?', power: 'bool?', savage: 'bool?', opp: 'bool?', ready: 'bool?', yes: 'list?', throw: 'bool?', off: 'bool?', to: 'dmg?' } },
  reroll: { n: 'перебросить кубик из журнала бросков (вдохновение, умение)', f: { roll: 'str', die: 'int?', via: 'str' } },
  'roll.take': { n: 'Везунчик: взять другой к20 этого броска (по книге к20 выбирает игрок)', f: { roll: 'str', die: 'int' } },
  // one — заклинание с несколькими лучами (Палящий луч): атаки не бросаются сразу, каждый луч — attack {ray: true}
  // ready — подготовить заклинание (Подготовка): условие словами; ячейка тратится сейчас, заклинание держится концентрацией.
  // held — выпустить подготовленное заклинание реакцией, когда условие случилось (ячейку не тратит, цели и броски — сейчас)
  cast: { n: 'наложить заклинание', f: { spell: 'id', slot: 'int?', via: 'str?', meta: 'ids?', opts: 'obj?', one: 'bool?', ready: 'str?', held: 'bool?', res: 'str?', adv: 'int?', insp: 'bool?', yes: 'list?', quick: 'bool?' } },
  // Подготовка (действием): when — условие словами, what — attack | move | other (заклинание — cast {ready})
  ready: { n: 'подготовить действие', f: { when: 'str', what: 'str' } },
  // подготовленное перемещение или другое действие случилось (реакция); атака — attack {ready}, заклинание — cast {held}
  'ready.go': { n: 'подготовленное сработало', f: {} },
  // mode — удар вещью по шагам: 'hit' — цена и бросок атаки, 'dmg' — урон попавших (hits: по элементу на попадание, true — крит)
  use: { n: 'использовать умение (Act)', f: { act: 'id', opts: 'obj?', mode: 'str?', hits: 'list?', adv: 'int?', insp: 'bool?', yes: 'list?' } },
  'res.set': { n: 'поправить ресурс вручную', f: { res: 'id', used: 'int' } },
  'slot.set': { n: 'поправить ячейки вручную', f: { lvl: 'int', used: 'int' } },
  // magic — удар магический (волшебное оружие, заклинание); weapon — урон от атаки оружием.
  // Нужны только когда у героя есть сопротивление «немагическому» или «атакам оружием»: без них ядро спросит (need).
  // adv, insp, yes — для спасброска концентрации, если урон его вызовет (слово мастера, вдохновение, «Да» в лотке)
  'hp.damage': { n: 'меня ранили', f: { n: 'int', type: 'dmg?', crit: 'bool?', magic: 'bool?', weapon: 'bool?', dex: 'str?', dodge: 'bool?', by: 'str?', adv: 'int?', insp: 'bool?', yes: 'list?' } },
  'hp.heal': { n: 'меня вылечили', f: { n: 'int' } },
  'hp.temp': { n: 'временные хиты', f: { n: 'int' } },
  'death.stable': { n: 'стабилизировали (Медицина, «Уход за умирающим»)', f: {} },
  'death.revive': { n: 'меня воскресил мастер', f: { n: 'int?' } },
  'conc.drop': { n: 'прекратить концентрацию', f: {} },
  // мастер просит спасбросок концентрации без урона (волна, землетрясение): Сл по умолчанию 10
  'conc.check': { n: 'спасбросок концентрации по просьбе мастера', f: { dc: 'int?', adv: 'int?', insp: 'bool?', yes: 'list?' } },
  'act.end': { n: 'закончить действующий эффект', f: { id: 'id' } },
  // by — кто наложил (очаровал, испугал, схватил); far — источник страха вне поля зрения; n — сколько ступеней истощения
  'cond.on': { n: 'состояние наложено', f: { id: 'cond', src: 'str?', dur: 'str?', by: 'str?', far: 'bool?', n: 'int?' } },
  'cond.off': { n: 'состояние снято', f: { id: 'cond', n: 'int?' } },
  stand: { n: 'встать (сбит с ног): половина скорости', f: {} },
  'exh.set': { n: 'истощение', f: { n: 'int' } },
  'rest.short': { n: 'короткий отдых', f: { hd: 'int?' } },
  'rest.long': { n: 'продолжительный отдых', f: { prep: 'obj?', modes: 'obj?' } },
  // surp — героя застигли врасплох (сказал мастер): первый ход пропускает, реакции до его конца нет; черта Бдительный — не застать
  'fight.start': { n: 'начало боя', f: { surp: 'bool?' } },
  'fight.end': { n: 'конец боя', f: {} },
  // second — второй ход в первом раунде (Воровские рефлексы Вора 17 уровня): раунд тот же, время не идёт
  'turn.start': { n: 'мой ход', f: { second: 'bool?' } },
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
  // к бою: оружие и то, чем пользуются из сумки (core/ready.js); «Бой» показывает только взятое
  'item.ready': { n: 'взять к бою или убрать из боя', f: { uid: 'str', on: 'bool' } },
  // поднять брошенное оружие (метнули — оно лежит, пока не поднимут)
  'item.pick': { n: 'поднять брошенное', f: { uid: 'str' } },
  'item.attune': { n: 'настроиться на вещь', f: { uid: 'str', on: 'bool' } },
  // заряды вещи вручную (И4б): n больше 0 — потрачено (свойство вещи без кнопки), меньше 0 — вернулось (решил мастер)
  'item.charges': { n: 'заряды вещи', f: { uid: 'str', n: 'int' } },
  // проклятие (И9): curse — сработало или мастер объявил; uncurse — снято (how: spell «Снятие проклятия», wish «Исполнение желаний», dm — мастер)
  'item.curse': { n: 'на вещи проклятие', f: { uid: 'str' } },
  'item.uncurse': { n: 'проклятие снято', f: { uid: 'str', how: 'str?' } },
  // вместилища (идея 8): положить во вместилище (into — uid рюкзака, сумки хранения) или достать (into нет)
  'item.put': { n: 'положить во вместилище или достать', f: { uid: 'str', into: 'str?' } },
  // любимые наверху листа (идея 1): k — act | spell | atk | item | skill | save; on — закрепить или убрать
  pin: { n: 'закрепить наверху листа', f: { k: 'str', id: 'str', on: 'bool' } },
  'onme.pin': { n: 'закрепить плитку в «На меня наложили»', f: { id: 'str', on: 'bool' } },
  'fight.pick': { n: 'выбрать плитки поля «Боя»', f: { field: 'str', list: 'list?' } },
  // эффект от другого (идея 4): spell — заклинание из правил (цифры листа меняются сами), n — своими словами, by — кто наложил
  'eff.add': { n: 'на героя наложили эффект', f: { spell: 'id?', gift: 'id?', die: 'int?', n: 'str?', by: 'str?', slot: 'int?', way: 'id?', creature: 'id?', num: 'int?' } },
  // потратить кость, которую герой тратит сам (Вдохновение барда, Указание; eff.spend): без roll — на бросок в лотке, с roll — к броску из журнала
  'eff.spend': { n: 'потратить кость эффекта', f: { id: 'id', roll: 'str?' } },
  'money.add': { n: 'деньги', f: { cp: 'int?', sp: 'int?', ep: 'int?', gp: 'int?', pp: 'int?' } },
  'form.enter': { n: 'принять облик', f: { creature: 'id', via: 'id' } },
  'form.leave': { n: 'вернуть свой облик', f: {} },
  'form.gear': { n: 'вещи в облике надеты или слились', f: { on: 'bool?' } },
  // призванные (карта механик П1+П2, engine/core/summons.js). uid — призванный (s1, s2 …); pick — выборы существа
  'summon.add': { n: 'призвать', f: { creature: 'id?', n: 'int?', via: 'id', slot: 'int?', pick: 'obj?', opts: 'obj?' } },
  // act — отпускает хозяин, в бою это его действие (фамильяр, скакун); all — все, кто пришёл тем же заклинанием
  'summon.end': { n: 'призванный ушёл', f: { uid: 'str', act: 'bool?', all: 'bool?' } },
  // magic — удар магический (ответ для сопротивления немагическому оружию); crit — крит (стойкость нежити); melee — ударил вблизи (раскалённое тело)
  'summon.hurt': { n: 'призванного ранили', f: { uid: 'str', n: 'int', type: 'dmg?', magic: 'bool?', crit: 'bool?', melee: 'bool?' } },
  // спасбросок призванного; magic — против заклинания или магии (сопротивление магии)
  'summon.save': { n: 'спасбросок призванного', f: { uid: 'str', ab: 'str', dc: 'int?', magic: 'bool?', adv: 'int?' } },
  // проверка призванного; sense — на какое чувство полагается (острые чувства)
  'summon.check': { n: 'проверка призванного', f: { uid: 'str', skill: 'str?', ab: 'str?', sense: 'str?', dc: 'int?', adv: 'int?' } },
  'summon.heal': { n: 'призванного вылечили', f: { uid: 'str', n: 'int' } },
  // off — снять состояние
  'summon.cond': { n: 'состояние призванного', f: { uid: 'str', id: 'cond', off: 'bool?' } },
  // mode: 'hit' (по умолчанию) — бросок атаки; 'dmg' — урон после попадания; 'crit' — урон крита; react — атака реакцией
  // foe — цель боя (состояния цели дают преимущество, урон отнимается сам); near — союзник рядом с целью (Тактика стаи);
  // charge — пробежал к цели для натиска (урон после попадания)
  'summon.attack': { n: 'атака призванного', f: { uid: 'str', with: 'id', mode: 'str?', adv: 'int?', react: 'bool?', type: 'dmg?', foe: 'str?', near: 'bool?', charge: 'bool?' } },
  'summon.use': { n: 'действие призванного', f: { uid: 'str', act: 'id', type: 'dmg?' } },
  // how — особый приказ (SUMMON_HOW): вместо своей атаки или бонусным действием
  'summon.order': { n: 'приказ призванному', f: { uid: 'str', how: 'str?' } },
  // скакун: сесть верхом (off — спешиться); верхом он ходит в ваш ход и только Рывок, Отход, Уклонение
  'summon.ride': { n: 'верхом на скакуне', f: { uid: 'str', off: 'bool?' } },
  // фамильяр: убрать в карманное измерение (off — позвать обратно); в бою действием
  'summon.away': { n: 'фамильяр спрятан', f: { uid: 'str', off: 'bool?' } },
  'summon.turn': { n: 'ход призванных со своей инициативой', f: { uid: 'str' } },
  // вышел из-под контроля (дьявол Адского зова: проверка Харизмы провалена); off — вернуть
  'summon.loose': { n: 'призванный вне контроля', f: { uid: 'str', off: 'bool?' } },
  // кость хитов нового уровня: одна на уровень, выпавшее ждёт в prefs.grow, пока уровень не взят
  'level.roll': { n: 'кость хитов нового уровня', f: { cls: 'id' } },
  'level.up': { n: 'новый уровень', f: { entry: 'obj' } },
  'level.down': { n: 'отменить последний уровень', f: {} },
  'insp.set': { n: 'вдохновение', f: { n: 'int' } },
  // правило мастера: opt — необязательное правило (OPTIONAL: черты, мультикласс…), rule — домашнее (HOUSE_RULES); on — включить или выключить
  'house.set': { n: 'правило мастера', f: { opt: 'str?', rule: 'str?', on: 'bool' } },
  // k — поле характера (ABOUT: traits, ideals, bonds, flaws), v — текст игрока; пустой текст стирает поле
  'who.about': { n: 'записать характер героя', f: { k: 'str', v: 'str' } },
  // имя и портрет после создания (проверка 2026-12-18): что передано, то меняется; portrait '' — убрать портрет
  'who.set': { n: 'имя или портрет героя', f: { name: 'str?', portrait: 'str?' } },
  // свои записи игрока на «Отыгрыше» (2026-12-18): категория, название, текст; без id — новая запись, с id — правка;
  // old — запись сделана из прежних общих заметок (who.about.notes), они стираются
  'note.set': { n: 'своя запись игрока', f: { id: 'str?', cat: 'str', n: 'str', text: 'str', old: 'bool?' } },
  'note.del': { n: 'удалить свою запись', f: { id: 'str' } },
  // сменить подготовленные после долгого отдыха, пока день не начался (state.prepOpen)
  'prep.set': { n: 'подготовить заклинания', f: { prep: 'obj' } },
  'mode.set': { n: 'выбрать режим (фаза луны …)', f: { mode: 'id', opt: 'id' } },
  // how: 'd20' (по умолчанию) — мастер попросил к20 после заклинания чародея, «1» — таблица; 'table' — сразу таблица
  // (мастер вернул «Поток хаоса» волной). Бросок решает всё сам; выбор нужен только при «Контролируемом хаосе».
  // step — на «1» к100 не бросается сам, а ждёт отдельного броска: how: 'due'
  surge: { n: 'волна дикой магии: мастер попросил бросок', f: { how: 'str?', step: 'bool?' } },
  // roll — какое из выпавших на к100 взять (state.surge); opts — чего не хватало строке (сколько существ)
  'surge.pick': { n: 'волна дикой магии: выбрать бросок и доиграть строку', f: { roll: 'int', opts: 'obj?' } },
  // книга заклинаний (волшебник): переписать заклинание 1+ круга списка класса — 50 зм и 2 часа за круг (Знаток школы — вдвое меньше).
  // scroll — со свитка: ядро бросает Интеллект (Магия) Сл 10 + круг, свиток пропадает при любом исходе; free — без золота (слово мастера)
  // uid — свиток из сумки с этим заклинанием: переписывание со свитка, свиток уходит сам
  'book.copy': { n: 'переписать заклинание в книгу', f: { spell: 'id', cls: 'id?', scroll: 'bool?', free: 'bool?', uid: 'str?' } },
  // цели боя (тред Б3; «Поле боя» 2026-12-11): имя и «упал», по желанию хиты, КД, состояния. foe — id цели (f1, f2 …).
  // count — пачка одинаковых («Гоблин 1» … «Гоблин 4»); list [{n?, hp?, ac?, kind?}] — пачка разных; surp — застигнуты врасплох
  'foe.add': { n: 'новая цель боя одним нажатием («Враг 1») или пачка врагов', f: { n: 'str?', count: 'int?', hp: 'int?', ac: 'int?', kind: 'str?', surp: 'bool?', list: 'list?' } },
  // hp — сколько хитов сейчас, max — максимум; res/vul/imm — виды урона; acted — уже ходила в первом раунде
  'foe.set': { n: 'поправить цель: хиты, КД, вид, сопротивления', f: { foe: 'str', n: 'str?', hp: 'int?', max: 'int?', ac: 'int?', kind: 'str?', res: 'list?', vul: 'list?', imm: 'list?', surp: 'bool?', acted: 'bool?' } },
  // by — урон по видам {fire: 7}; half — цель спаслась от «половины урона»
  'foe.hurt': { n: 'урон по цели', f: { foe: 'str', n: 'int?', type: 'dmg?', by: 'obj?', half: 'bool?' } },
  'foe.heal': { n: 'цель вылечилась', f: { foe: 'str', n: 'int' } },
  'foe.cond': { n: 'состояние на цели', f: { foe: 'str', id: 'cond', off: 'bool?' } },
  // союзники на поле боя (лёгкие записи; ally — id a1, a2 …). Заклинание или умение на союзника — cast/use {opts.ally | opts.allies}
  'ally.add': { n: 'союзник на поле боя', f: { n: 'str', hp: 'int?', max: 'int?', ac: 'int?' } },
  'ally.set': { n: 'поправить союзника', f: { ally: 'str', n: 'str?', hp: 'int?', max: 'int?', ac: 'int?', temp: 'int?' } },
  'ally.off': { n: 'союзник ушёл с поля боя', f: { ally: 'str' } },
  'ally.hurt': { n: 'союзника ранили', f: { ally: 'str', n: 'int' } },
  'ally.heal': { n: 'союзника вылечили', f: { ally: 'str', n: 'int' } },
  'ally.cond': { n: 'состояние на союзнике', f: { ally: 'str', id: 'cond', off: 'bool?' } },
  // эффект, наложенный кем-то другим (словами): by — кто
  'ally.eff': { n: 'эффект на союзнике', f: { ally: 'str', n: 'str', by: 'str?', off: 'bool?' } },
  // урон своей области (Лунный луч, Духовные стражи): существо вошло или начало ход внутри. id — действующее заклинание;
  // foe — по какой цели (с хитами — отнимется само); save — 'ok' спаслась / 'fail' провалила; type — вид, если на выбор
  'zone.hit': { n: 'урон своей области', f: { id: 'id', foe: 'str?', save: 'str?', type: 'dmg?' } },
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
  // parts — из чего сложен mod [{n: имя, v: число}] (прибавки костями — в plus); why — чьё преимущество и помеха {adv, dis, no: [имена]};
  // min — наименьшее на к20 («Надёжный талант»); luck — Везунчик (ещё к20); fate — к20 заменён Знамением; max — урон по максимуму
  roll: { n: 'брошены кости', f: { kind: 'str', dice: 'list', mod: 'int', total: 'int', adv: 'int?', crit: 'bool?', fumble: 'bool?', tags: 'list?', id: 'str?', of: 'str?', re: 'bool?', fail: 'bool?', ok: 'bool?', dc: 'int?', plus: 'list?', parts: 'list?', why: 'obj?', min: 'int?', low: 'int?', luck: 'bool?', fate: 'bool?', max: 'bool?', sum: 'str?' } },
  'hp.hit': { n: 'получен урон', f: { n: 'int', type: 'dmg?', crit: 'bool?', res: 'str?' } },
  'hp.heal': { n: 'хиты восстановлены', f: { n: 'int' } },
  'hp.temp': { n: 'временные хиты', f: { n: 'int' } },
  'hp.zero': { n: 'хиты упали до 0', f: {} },
  // okN/failN — сколько успехов и провалов стало после броска (итог под числом в лотке); up — 20: встал с 1 хитом
  'death.save': { n: 'спасбросок от смерти', f: { ok: 'bool', v: 'int', okN: 'int?', failN: 'int?', up: 'bool?' } },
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
  // кость «потрачу сам» (Вдохновение барда) встала в ближайший бросок
  'act.go': { n: 'эффект потрачен на ближайший бросок', f: { id: 'id' } },
  'cond.on': { n: 'состояние наложено', f: { id: 'cond' } },
  'cond.off': { n: 'состояние снято', f: { id: 'cond' } },
  exh: { n: 'истощение', f: { n: 'int' } },
  rest: { n: 'отдых', f: { kind: 'str' } },
  level: { n: 'новый уровень', f: { to: 'int', cls: 'id' } },
  'item.on': { n: 'вещь надета', f: { uid: 'str', slot: 'str' } },
  'item.off': { n: 'вещь снята', f: { uid: 'str' } },
  // из стопки взята одна штука отдельной строкой (to — новая строка), например кинжал из двух во вторую руку
  'item.split': { n: 'одна штука из стопки', f: { uid: 'str', to: 'str' } },
  'item.ready': { n: 'вещь взята к бою или убрана', f: { uid: 'str', on: 'bool' } },
  'item.away': { n: 'оружие брошено и лежит', f: { uid: 'str' } },
  'item.pick': { n: 'брошенное поднято', f: { uid: 'str' } },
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
  'summon.away': { n: 'фамильяр спрятан', f: { uid: 'str', on: 'bool' } },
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
  // into — куда положили, from — откуда достали
  'item.put': { n: 'вещь переложена', f: { uid: 'str', into: 'str?', from: 'str?' } },
  pin: { n: 'закреплено наверху листа или убрано', f: { k: 'str', id: 'str', on: 'bool' } },
  'onme.pin': { n: 'плитка «На меня наложили» закреплена или откреплена', f: { id: 'str', on: 'bool' } },
  'fight.pick': { n: 'выбраны плитки поля «Боя»', f: { field: 'str', n: 'int' } },
  money: { n: 'деньги изменились', f: { cp: 'int?', sp: 'int?', ep: 'int?', gp: 'int?', pp: 'int?' } },
  cost: { n: 'потрачено время хода', f: { what: 'str' } },
  insp: { n: 'вдохновение', f: { n: 'int' } },
  'who.about': { n: 'характер записан', f: { k: 'str' } },
  'who.set': { n: 'имя или портрет изменены', f: { name: 'bool', portrait: 'bool' } },
  'note.set': { n: 'своя запись сохранена', f: { id: 'str', new: 'bool' } },
  'note.del': { n: 'своя запись удалена', f: { id: 'str' } },
  house: { n: 'правило мастера изменено', f: { k: 'str', on: 'bool' } },
  time: { n: 'прошло время', f: { s: 'int' } },
  // ok — записано (со свитка проверка может не удаться); gp — сколько золота ушло; h — часов работы
  'book.copy': { n: 'заклинание переписано в книгу', f: { spell: 'id', ok: 'bool', gp: 'int', h: 'int' } },
  'foe.add': { n: 'новая цель боя', f: { foe: 'str', n: 'str' } },
  'foe.name': { n: 'цель названа', f: { foe: 'str', n: 'str' } },
  'foe.down': { n: 'у цели 0 хитов', f: { foe: 'str', up: 'bool?' } },
  'foe.off': { n: 'цель ушла из боя', f: { foe: 'str' } },
  'foe.set': { n: 'цель поправлена', f: { foe: 'str' } },
  // n — на сколько изменились хиты (урон со знаком минус), cur — сколько стало
  'foe.hp': { n: 'хиты цели', f: { foe: 'str', n: 'int', cur: 'int' } },
  'foe.cond': { n: 'состояние цели', f: { foe: 'str', id: 'cond', on: 'bool' } },
  'ally.add': { n: 'новый союзник', f: { ally: 'str', n: 'str' } },
  'ally.set': { n: 'союзник поправлен', f: { ally: 'str' } },
  'ally.off': { n: 'союзник ушёл', f: { ally: 'str' } },
  'ally.hp': { n: 'хиты союзника', f: { ally: 'str', n: 'int', cur: 'int' } },
  'ally.cond': { n: 'состояние союзника', f: { ally: 'str', id: 'cond', on: 'bool' } },
  'ally.eff': { n: 'эффект на союзнике', f: { ally: 'str', n: 'str', on: 'bool' } },
  zone: { n: 'урон области', f: { id: 'id', foe: 'str?' } },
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
  familiar: 'фамильяр: сам не атакует, передаёт заклинания касанием, прячется на время',
  steed: 'скакун: на нём можно ехать верхом',
  companion: 'спутник класса',
};
/** Как отдан приказ (summon.order how): forgo — вместо одной своей атаки; bonus — бонусным действием (Исключительная дрессировка, Наделение повелителя цепи). */
/**
 * Общие свойства существ (creature.traits[].prop): ядро считает их само (engine/core/summons.js).
 * @type {Record<string,string>}
 */
export const CREATURE_PROPS = {
  nm: 'сопротивление (imm: иммунитет) дробящему, колющему и рубящему урону от немагического оружия; but — кроме посеребрённого или адамантинового',
  magicRes: 'сопротивление магии: преимущество на спасброски против заклинаний и другой магии',
  magicAtk: 'магическое оружие: его атаки оружием магические',
  fort: 'стойкость нежити: урон до 0 (не излучение и не крит) — спасбросок Телосложения Сл 5 + урон, успех — 1 хит',
  charge: 'натиск или прыжок на добычу: пробежал не меньше feet футов по прямой и попал — урон dmg, спасбросок save или состояние cond',
  burst: 'взрыв при смерти: умирая, бьёт тех, кто рядом',
  frenzy: 'кровавое бешенство: преимущество на рукопашные атаки по раненой цели',
  heat: 'раскалённое тело: кто коснулся или ударил вблизи, получает урон',
};

export const SUMMON_HOW = { forgo: 'вместо одной своей атаки', bonus: 'бонусным действием' };

export const BASIC_ACTS = [
  { id: 'dodge', n: 'Уклонение', cost: 'action', eff: { dur: '1 round', end: 'turn-start', mods: [{ k: 'dis.attacked' }, { k: 'adv.save-dex' }] }, note: 'если видите атакующего; пропадает, если недееспособны или скорость 0' },
  { id: 'dash', n: 'Рывок', cost: 'action', eff: { dur: '1 round', end: 'turn-end', mods: [{ k: 'speed.mul', v: 2 }] }, note: 'ещё столько же перемещения в этот ход' },
  { id: 'disengage', n: 'Отход', cost: 'action', eff: { dur: '1 round', end: 'turn-end' }, note: 'ваше перемещение не провоцирует атак до конца хода' },
  { id: 'help', n: 'Помощь', cost: 'action', note: 'союзник с преимуществом на проверку или первую атаку' },
  { id: 'hide', n: 'Засада', cost: 'action', note: 'проверка Ловкости (Скрытность)' },
  // подготовка — команда ready (атака, перемещение, другое) или cast {ready} (заклинание: ячейка сразу, держится концентрацией);
  // срабатывает реакцией до начала вашего следующего хода: attack {ready}, cast {held}, ready.go
  { id: 'ready', n: 'Подготовка', cost: 'action', eff: { dur: '1 round', end: 'turn-start' }, note: 'действие реакцией по условию; заклинание держит концентрацию' },
  { id: 'search', n: 'Поиск', cost: 'action', note: 'проверка Мудрости (Восприятие) или Интеллекта (Анализ)' },
  { id: 'use-object', n: 'Использование предмета', cost: 'action' },
  { id: 'stabilize', n: 'Первая помощь', cost: 'action', note: 'существо с 0 хитов: проверка Мудрости (Медицина) Сл 10; успех — стабилизировано' },
  // провоцированная атака — бросок атаки attack {opp: true}: реакция, одна рукопашная атака
  { id: 'opportunity', n: 'Провоцированная атака', cost: 'reaction', note: 'враг, которого вы видите, уходит из вашей досягаемости: одна рукопашная атака по нему' },
  { id: 'escape', n: 'Высвободиться из захвата', cost: 'action', hook: 'escape-grapple', note: 'Сила (Атлетика) или Ловкость (Акробатика) против Силы (Атлетики) схватившего; при ничьей захват держится' },
  // захват и толчок — вместо одной атаки действия Атака (цена — та атака: hook contest)
  { id: 'grapple', n: 'Захват', cost: 'free', hook: 'contest', note: 'вместо одной атаки действия Атака; свободная рука; цель не больше вас на один размер; Сила (Атлетика) против Силы (Атлетики) или Ловкости (Акробатики) цели; ничья — не вышло' },
  { id: 'shove', n: 'Толчок', cost: 'free', hook: 'contest', note: 'вместо одной атаки действия Атака; цель не больше вас на один размер; Сила (Атлетика) против Силы (Атлетики) или Ловкости (Акробатики) цели; победа — сбить с ног или оттолкнуть на 5 футов' },
  // укрытие: пока стоите за ним (снять — «Закончить» в «Действует»)
  { id: 'cover-half', n: 'Укрытие наполовину', cost: 'free', eff: { dur: 'special', mods: [{ k: 'ac', v: 2 }, { k: 'save.dex', v: 2 }] }, note: 'низкая стена, мебель, другое существо: +2 к КД и спасброскам Ловкости' },
  { id: 'cover-three', n: 'Укрытие на три четверти', cost: 'free', eff: { dur: 'special', mods: [{ k: 'ac', v: 5 }, { k: 'save.dex', v: 5 }] }, note: 'бойница, толстый ствол: +5 к КД и спасброскам Ловкости' },
];

// Дары от других героев и существ, не заклинания (умения классов, «Помощь»): eff.add {gift}; данные — gifts.js
export { GIFTS } from './gifts.js';
