// Черты остальных книг 2014 (33): Сокровищница драконов Физбана, Эберрон, Том врагов Морденкайнена, Книга многих вещей,
// Стриксхейвен, Слава великанов, Драконье копьё, Сигил и Внешние земли.
// Цифры сверены с английскими книгами, названия — dnd.su. Кампанийные требования («кампания Драконьего копья»,
// «Плоскостей») держит выключатель книги hero.books.

import { AB6, ALL_LISTS, half, abPick, sp, cantrip, spellPick, pbUses } from './parts.js';

/** Удары великанов: id, имя, англ., кость и вид урона, спасбросок, состояние, что ещё. @type {Array<[string,string,string,string,string,string,string|null,string]>} */
const STRIKES = [
  ['cloud', 'Облачный удар', 'Cloud Strike', '1d4', 'snd', 'wis', null, 'при провале вы невидимы для цели до начала своего следующего хода или пока не атакуете и не наложите заклинание'],
  ['fire', 'Огненный удар', 'Fire Strike', '1d10', 'fire', '', null, ''],
  ['frost', 'Ледяной удар', 'Frost Strike', '1d6', 'cold', 'con', null, 'при провале скорость цели 0 до начала вашего следующего хода'],
  ['hill', 'Холмовой удар', 'Hill Strike', '1d6', 'weapon', 'str', 'prone', ''],
  ['stone', 'Каменный удар', 'Stone Strike', '1d6', 'force', 'str', null, 'при провале цель отталкивается на 10 футов по прямой'],
  ['storm', 'Штормовой удар', 'Storm Strike', '1d6', 'elec', 'con', null, 'при провале у цели помеха на атаки до начала вашего следующего хода'],
];

/** Сл умений черт великанов: 8 + бонус мастерства + модификатор поднятой чертой характеристики. @param {string} feat */
const giantDc = (feat) => `8 + pb + mod.$${feat}`;

/** Характеристика заклинаний, выбранная в «Наследнике Внешних Планов» и «Посвящённом в Высшее волшебство». */
const SCION_AB = '$scion-of-the-outer-planes-ab.ab';
const HIGH_SORCERY_AB = '$initiate-of-high-sorcery-ab.ab';

/** Луны Кринна: id варианта, имя, англ., из чего выбрать два заклинания 1 круга. @type {Array<[string,string,string,string[]]>} */
const MOONS = [
  ['nuitari', 'Нуитари (чёрная луна)', 'Nuitari', ['dissonant-whispers', 'false-life', 'hex', 'ray-of-sickness']],
  ['lunitari', 'Лунитари (красная луна)', 'Lunitari', ['color-spray', 'disguise-self', 'feather-fall', 'longstrider']],
  ['solinari', 'Солинари (белая луна)', 'Solinari', ['comprehend-languages', 'detect-evil-and-good', 'protection-from-evil-and-good', 'shield']],
];

/** Внешние Планы «Наследника»: id, имя, сопротивление, заговор. @type {Array<[string,string,string,string,string]>} */
const PLANES = [
  ['chaotic', 'Хаотичный Внешний План', 'Chaotic Outer Plane', 'poi', 'minor-illusion'],
  ['evil', 'Злой Внешний План', 'Evil Outer Plane', 'necro', 'chill-touch'],
  ['good', 'Добрый Внешний План', 'Good Outer Plane', 'rad', 'sacred-flame'],
  ['lawful', 'Законопослушный Внешний План', 'Lawful Outer Plane', 'force', 'guidance'],
  ['outlands', 'Внешние земли', 'The Outlands', 'psy', 'mage-hand'],
];

/** Факультеты Стриксхейвена: id, имя, три заговора (выбрать два), списки для заклинания 1 круга. @type {Array<[string,string,string[],string[]]>} */
const COLLEGES = [
  ['lorehold', 'Лорхолд', ['light', 'sacred-flame', 'thaumaturgy'], ['cleric', 'wizard']],
  ['prismari', 'Призмари', ['fire-bolt', 'prestidigitation', 'ray-of-frost'], ['bard', 'sorcerer']],
  ['quandrix', 'Квандрикс', ['druidcraft', 'guidance', 'mage-hand'], ['druid', 'wizard']],
  ['silverquill', 'Сильверквилл', ['sacred-flame', 'thaumaturgy', 'vicious-mockery'], ['bard', 'cleric']],
  ['witherbloom', 'Визерблум', ['chill-touch', 'druidcraft', 'spare-the-dying'], ['druid', 'wizard']],
];

/** Руны «Ваятеля рун»: руна и её заклинание 1 круга. */
const RUNE_SPELLS = ['fog-cloud', 'inflict-wounds', 'chromatic-orb', 'disguise-self', 'burning-hands', 'speak-with-animals', 'armor-of-agathys', 'goodberry', 'longstrider', 'command', 'entangle', 'sanctuary', 'thunderwave'];

/** «Туз в рукаве» Картоманта: список, имя, характеристика, чей это список, если не одного класса. @type {Array<[string,string,string,any?]>} */
const ACES = [
  ['artificer', 'Изобретатель', 'int'], ['bard', 'Бард', 'cha'], ['cleric', 'Жрец', 'wis'], ['druid', 'Друид', 'wis'], ['paladin', 'Паладин', 'cha'],
  ['ranger', 'Следопыт', 'wis'], ['sorcerer', 'Чародей', 'cha'], ['warlock', 'Колдун', 'cha'],
  // список волшебника свой и у мистического рыцаря с мистическим ловкачом
  ['wizard', 'Волшебник', 'int', { or: [{ cls: ['wizard'] }, { has: ['spellcasting-ek', 'spellcasting-at'] }] }],
];

/** «Хаотическая вспышка» Когорты Хаоса: строки таблицы к4, каждая до конца следующего хода. @type {any[]} */
const FLARES = [
  { id: 'chaotic-flare-1', n: 'Ярость боя', cost: 'free', note: 'существо на ваш выбор, которое вы видите: преимущество на броски атаки и помеха на проверки характеристик' },
  { id: 'chaotic-flare-2', n: 'Поле помех', cost: 'free', when: 'near-enter', dmg: [{ d: '1d8', t: 'force' }], note: 'каждое существо, которое начинает ход в 5 футах от вас или впервые за ход туда входит' },
  { id: 'chaotic-flare-3', n: 'Без оков', cost: 'free', if: 'turn:own', note: 'перемещаясь, один раз потратьте часть ходьбы или всю на телепорт на столько же футов в свободное место, которое вы видите' },
  { id: 'chaotic-flare-4', n: 'Воющие ветра', cost: 'free', note: 'вы и все существа в 15 футах — с помехой на спасброски Мудрости', eff: { id: 'chaotic-flare-4', dur: 'next-turn-end', with: 'chaotic-flare', mods: [{ k: 'dis.save-wis' }] } },
];

/** Рыцарские ордена Соламнии: общая заметка. */
const ORDERS = 'рыцарь состоит только в одном ордене, но сохраняет черты прежних орденов';

/** Метки драконов у рас Эберрона: с ними «Искажённую метку» не берут. */
export const NO_MARK = {
  or: [
    { race: ['half-elf-mark-detection', 'half-elf-mark-storm', 'half-orc-mark-finding', 'human-mark-finding', 'human-mark-handling', 'human-mark-making', 'human-mark-passage', 'human-mark-sentinel'] },
    { sub: ['mark-of-healing', 'mark-of-hospitality', 'mark-of-scribing', 'mark-of-shadow', 'mark-of-warding'] },
  ],
};

/** @type {any[]} */
export const other = [
  // ——— Сокровищница драконов Физбана ———
  { id: 'gift-of-the-chromatic-dragon', n: 'Дар цветного дракона', en: 'Gift of the Chromatic Dragon', book: 'ftd', page: 17,
    acts: [
      { id: 'chromatic-infusion', cost: 'bonus', range: 'touch', use: { n: 1, on: 'long' }, eff: { id: 'chromatic-infusion', dur: '1 min', weapon: {}, mods: [{ k: 'dmg.dice.weapon', v: '1d4', t: ['acid', 'cold', 'fire', 'elec', 'poi'] }] }, note: 'простое или воинское оружие на минуту наносит при попадании ещё 1к4 урона выбранного вида: кислота, холод, огонь, электричество или яд' },
      pbUses('reactive-resistance', 'reaction', { when: 'damage', if: 'type:acid|cold|fire|elec|poi', hook: 'res-dmg', note: 'урон кислотой, холодом, огнём, электричеством или ядом: сопротивление этому урону' }),
    ] },
  { id: 'gift-of-the-gem-dragon', n: 'Дар самоцветного дракона', en: 'Gift of the Gem Dragon', book: 'ftd', page: 17, asi: half('int', 'wis', 'cha'),
    acts: [pbUses('telekinetic-reprisal', 'reaction', { when: 'damage', range: 10, save: { ab: 'str', dc: '8 + pb + mod.$gift-of-the-gem-dragon', half: true }, dmg: [{ d: '2d8', t: 'force' }], note: 'урон от существа в 10 футах: при провале оно ещё отталкивается на 10 футов' })] },
  { id: 'gift-of-the-metallic-dragon', n: 'Дар металлического дракона', en: 'Gift of the Metallic Dragon', book: 'ftd', page: 17,
    choose: [abPick('gift-of-the-metallic-dragon-ab')],
    spells: [sp('cure-wounds', '$gift-of-the-metallic-dragon-ab.ab', 'long', true)],
    acts: [pbUses('protective-wings', 'reaction', { when: ['hit', 'ally-hit'], range: 5, roll: 'pb', note: 'по вам или существу в 5 футах попала атака: +бонус мастерства к КД цели против этой атаки' })] },

  // ——— Эберрон ———
  { id: 'aberrant-dragonmark', n: 'Искажённая метка дракона', en: 'Aberrant Dragonmark', book: 'erlw', page: 52, pre: { not: NO_MARK }, asi: half('con'),
    choose: [
      spellPick('aberrant-dragonmark-cantrip', 'Заговор чародея', { lists: ['sorcerer'], lvl: [0] }, { ab: 'con' }),
      spellPick('aberrant-dragonmark-spell', 'Заклинание чародея 1 круга', { lists: ['sorcerer'], lvl: [1] }, { ab: 'con', use: 'short' }),
    ],
    acts: [
      { id: 'aberrant-surge', n: 'Искажённая метка: всплеск', cost: 'free', when: 'cast', if: 'lvl:1 & spell:$aberrant-dragonmark-spell', pay: [{ hd: 1 }], tgt: { self: 'only' }, roll: '1d(die)', hook: 'aberrant-surge', note: 'накладываете меткой заклинание 1 круга: чётное — столько временных хитов вам, нечётное — столько урона силовым полем случайному существу в 30 футах' },
      { id: 'aberrant-surge-back', n: 'Искажённая метка: никого рядом', cost: 'free', tgt: { self: 'only' }, upTo: { n: 12, ask: 'Сколько выпало на кости хитов?' }, hurts: { d: 'n', t: 'force' }, note: 'на всплеске выпало нечётное, а в 30 футах никого: урон силовым полем получаете вы' },
    ],
    note: 'нельзя, если у вас уже есть метка дракона; накладывая заклинание 1 круга меткой, можно потратить кость хитов: чётное — столько временных хитов, нечётное — столько урона силовым полем случайному существу в 30 футах (никого — вам); у метки есть изъян (таблица к8)' },
  { id: 'revenant-blade', n: 'Призрачный клинок', en: 'Revenant Blade', book: 'erlw', page: 22, pre: { race: ['elf'] }, asi: half('str', 'dex'),
    mods: [{ k: 'ac', v: 1, if: 'wield:double-bladed-scimitar & wield:two' }, { k: 'weapon.finesse.double-bladed-scimitar' }],
    note: 'двухклинковый скимитар в двух руках: +1 к КД, и у него свойство «фехтовальное»' },

  // ——— Том врагов Морденкайнена ———
  { id: 'svirfneblin-magic', n: 'Магия свирфнеблинов', en: 'Svirfneblin Magic', book: 'mtf', page: 114, pre: { race: ['deep-gnome'] },
    spells: [{ ...sp('nondetection', 'int'), self: true, alter: [{ k: 'comp', v: 'ME' }] }, sp('blindness-deafness', 'int', 'long'), sp('blur', 'int', 'long'), sp('disguise-self', 'int', 'long')],
    note: '«Необнаружимость» — только на себя и без материального компонента' },

  // ——— Книга многих вещей ———
  { id: 'cartomancer', n: 'Картомант', en: 'Cartomancer', book: 'bmt', page: 49, pre: { lvl: 4, cast: 'class' }, // умение класса, заговора от расы мало: карта берёт список своего класса
    spells: [cantrip('prestidigitation')],
    // «Туз в рукаве»: заклинание из списка своего класса, на который есть ячейки; список — по классам героя
    choose: [{
      id: 'cartomancer-ace', n: 'Туз в рукаве: из какого списка', swap: 'long',
      from: { opts: ACES.map(([cls, n, ab, own]) => ({ id: `cartomancer-${cls}`, n, pre: own || { cls: [cls] }, data: { ab }, choose: [{ ...spellPick(`cartomancer-${cls}-spell`, 'Заклинание в карте', { lists: [cls], lvl: 'slot', time: 'action' }, { ab, use: 'long', swap: 'long' }), time: 'bonus' }] })) },
    }],
    note: 'колода карт — фокусировка; «Фокусы» прячут вербальный и соматический компоненты в разговоре и обращении с картами; после продолжительного отдыха заклинание своего списка (время 1 действие, круг, на который есть ячейки) вкладывается в карту на 8 часов: бонусным действием карта накладывает его' },

  // ——— Стриксхейвен ———
  { id: 'strixhaven-initiate', n: 'Поступивший в Стриксхейвен', en: 'Strixhaven Initiate', book: 'scc', page: 36,
    choose: [
      abPick('strixhaven-initiate-ab'),
      {
        id: 'strixhaven-initiate-college', n: 'Факультет',
        from: {
          opts: COLLEGES.map(([id, n, cantrips, lists]) => ({
            id: `strixhaven-${id}`, n,
            choose: [
              spellPick(`strixhaven-${id}-cantrips`, 'Два заговора факультета', { ids: cantrips, lvl: [0] }, { count: 2, ab: '$strixhaven-initiate-ab.ab' }),
              spellPick(`strixhaven-${id}-spell`, 'Заклинание I круга', { lists, lvl: [1] }, { ab: '$strixhaven-initiate-ab.ab', use: 'long', slots: true }),
            ],
          })),
        },
      },
    ],
    note: 'студент Стриксхейвена берёт факультет своей предыстории' },
  { id: 'strixhaven-mascot', n: 'Талисман Стриксхейвена', en: 'Strixhaven Mascot', mods: [{ k: 'say.attack', v: 'вместо одной из атак талисман может ударить своей реакцией', if: '!spell' }], book: 'scc', page: 37, pre: { lvl: 4, has: ['strixhaven-initiate'] },
    spells: [{ id: 'find-familiar', how: 'known', ab: '$strixhaven-initiate-ab.ab', ritual: 'only' }],
    acts: [{ id: 'mascot-swap', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ slot: 2 }], note: 'поменяться местами с талисманом в 60 футах; ещё раз — за ячейку 2 круга или выше' }],
    note: '«Поиск фамильяра» — только ритуалом; фамильяр — талисман вашего факультета; вместо одной атаки действия Атака талисман атакует реакцией' },

  // ——— Слава великанов ———
  {
    id: 'strike-of-the-giants', n: 'Удар великанов', en: 'Strike of the Giants', book: 'bgg', page: 19,
    pre: { or: [{ prof: 'weapon.martial' }, { bg: ['giant-foundling'] }] },
    choose: [{
      id: 'strike-of-the-giants-kind', n: 'Какой удар',
      from: {
        opts: STRIKES.map(([id, n, en, d, t, save, cond, note]) => ({
          id: `giant-strike-${id}`, n, en,
          acts: [pbUses(`giant-strike-${id}-use`, 'free', {
            when: 'my-hit', if: 'atk:weapon & !weapon:ammunition', turnOnce: 'giant-strike', dmg: [{ d, t }],
            ...(save ? { save: { ab: save, dc: '8 + pb + max(mod.str, mod.con)', full: true } } : {}),
            ...(cond ? { cond: [{ id: cond }] } : {}),
            note: `раз в ход при попадании рукопашной атакой оружием или метательным оружием${note ? `; ${note}` : ''}`,
          })],
        })),
      },
    }],
  },
  { id: 'ember-of-the-fire-giant', n: 'Пылкость огненного великана', en: 'Ember of the Fire Giant', book: 'bgg', page: 17, pre: { lvl: 4, has: ['giant-strike-fire'] }, asi: half('str', 'con', 'wis'),
    mods: [{ k: 'res.fire' }],
    acts: [pbUses('searing-ignition', 'action', { instead: 'attack', turnOnce: 'searing-ignition', area: { shape: 'sphere', size: 15 }, save: { ab: 'dex', dc: giantDc('ember-of-the-fire-giant'), half: true }, dmg: [{ d: '1d8 + pb', t: 'fire' }], cond: [{ id: 'blinded', dur: '1 round' }], note: 'вместо одной атаки действия Атака, не чаще раза в ход; существа по выбору; ослепление — только при провале' })] },
  { id: 'fury-of-the-frost-giant', n: 'Неистовство ледяного великана', en: 'Fury of the Frost Giant', book: 'bgg', page: 17, pre: { lvl: 4, has: ['giant-strike-frost'] }, asi: half('str', 'con', 'wis'),
    mods: [{ k: 'res.cold' }],
    acts: [pbUses('frigid-retaliation', 'reaction', { when: 'hit', range: 30, save: { ab: 'con', dc: giantDc('fury-of-the-frost-giant') }, dmg: [{ d: '1d8 + pb', t: 'cold' }], note: 'сразу после попадания по вам с уроном от существа, которое вы видите; при провале ещё скорость 0 до конца его следующего хода' })] },
  { id: 'guile-of-the-cloud-giant', n: 'Коварство облачного великана', en: 'Guile of the Cloud Giant', book: 'bgg', page: 18, pre: { lvl: 4, has: ['giant-strike-cloud'] }, asi: half('str', 'con', 'cha'),
    acts: [pbUses('cloudy-escape', 'reaction', { when: 'hit', hook: 'res-dmg', note: 'существо, которое вы видите, попало по вам: сопротивление урону этой атаки, затем телепорт в видимое свободное место в 30 футах' })] },
  { id: 'keenness-of-the-stone-giant', n: 'Чуткость каменного великана', en: 'Keenness of the Stone Giant', book: 'bgg', page: 18, pre: { lvl: 4, has: ['giant-strike-stone'] }, asi: half('str', 'con', 'wis'),
    mods: [{ k: 'sense.darkvision.or', v: 60 }],
    acts: [pbUses('stone-throw', 'bonus', { range: 60, atk: 'ranged-spell', hit: 'pb + mod.$keenness-of-the-stone-giant', dmg: [{ d: '1d10', t: 'force' }], save: { ab: 'str', dc: giantDc('keenness-of-the-stone-giant'), full: true }, cond: [{ id: 'prone' }], note: 'нужен камень; при провале спасброска цель сбита с ног' })],
    note: 'если тёмное зрение уже есть, его дальность +60 футов' },
  { id: 'soul-of-the-storm-giant', n: 'Душа штормового великана', en: 'Soul of the Storm Giant', book: 'bgg', page: 19, pre: { lvl: 4, has: ['giant-strike-storm'] }, asi: half('str', 'wis', 'cha'),
    acts: [pbUses('maelstrom-aura', 'bonus', {
      range: 'self',
      eff: {
        id: 'maelstrom-aura', dur: '1 round', end: ['turn-start', 'incapacitated'], mods: [{ k: 'res.elec' }, { k: 'res.snd' }, { k: 'dis.attacked' }],
        acts: [{ id: 'maelstrom-slow', n: 'Душа штормового великана: вихрь', cost: 'free', when: 'start-turn-near', range: 10, save: { ab: 'str', dc: giantDc('soul-of-the-storm-giant') }, note: 'существо, которое начинает ход в ауре: при провале скорость вдвое меньше до начала его следующего хода' }],
      },
      note: 'аура 10 футов до начала следующего хода или пока вы не недееспособны',
    })] },
  { id: 'vigor-of-the-hill-giant', n: 'Стойкость холмового великана', en: 'Vigor of the Hill Giant', book: 'bgg', page: 19, pre: { lvl: 4, has: ['giant-strike-hill'] }, asi: half('str', 'con', 'wis'),
    acts: [{ id: 'bulwark', cost: 'reaction', when: 'pushed', note: 'эффект сдвигает вас на 5 футов и больше или сбивает с ног: вы остаётесь на месте и на ногах' }],
    mods: [{ k: 'hd.heal.add', v: 'mod.con + pb' }],
    note: 'съев еду на коротком отдыхе и потратив кости хитов, восстанавливаете ещё модификатор Телосложения + бонус мастерства' },
  { id: 'rune-shaper', n: 'Ваятель рун', en: 'Rune Shaper', book: 'bgg', page: 18, pre: { or: [{ cast: 'class' }, { bg: ['rune-carver'] }] },
    choose: [
      abPick('rune-shaper-ab'),
      spellPick('rune-shaper-runes', 'Руна', { ids: RUNE_SPELLS, lvl: [1] }, { ab: '$rune-shaper-ab.ab', use: 'long', slots: true, total: 'pb / 2', swap: 'level' }),
    ],
    spells: [{ ...sp('comprehend-languages', '$rune-shaper-ab.ab', 'long', true), say: 'раз в день без ячейки и материала' }],
    note: 'рун известно: половина бонуса мастерства вниз (с 9 уровня две, с 17 — три); после продолжительного отдыха руны наносятся на предметы, их заклинания известны до следующего отдыха; руной без ячейки и материальных компонентов — раз за отдых; каждый новый уровень — можно заменить руну' },

  // ——— Драконье копьё ———
  {
    id: 'initiate-of-high-sorcery', n: 'Посвящённый в Высшее волшебство', en: 'Initiate of High Sorcery', book: 'dsotdq', page: 32,
    pre: { or: [{ cls: ['sorcerer', 'wizard'] }, { bg: ['mage-of-high-sorcery'] }] },
    choose: [
      abPick('initiate-of-high-sorcery-ab'),
      spellPick('initiate-of-high-sorcery-cantrip', 'Заговор волшебника', { lists: ['wizard'], lvl: [0] }, { ab: HIGH_SORCERY_AB }),
      {
        id: 'initiate-of-high-sorcery-moon', n: 'Луна',
        from: {
          opts: MOONS.map(([id, n, en, ids]) => ({
            id: `high-sorcery-${id}`, n, en,
            choose: [spellPick(`high-sorcery-${id}-spells`, 'Два заклинания луны', { ids, lvl: [1] }, { count: 2, ab: HIGH_SORCERY_AB, use: 'long', slots: true })],
          })),
        },
      },
    ],
  },
  ...[
    ['black', 'Адепт Чёрных одежд', 'Adept of the Black Robes', 31, 'nuitari', ['enchantment', 'necromancy'],
      { id: 'life-channel', cost: 'free', when: 'cast-dmg', if: 'has:save & lvl:1', range: 60, pay: [{ hd: 'n', min: 1, max: 9, lvl: true }], hook: 'extra-dmg', dmg: [{ d: '(n)d(die)', t: 'weapon' }], note: 'существо, которое вы видите, провалило спасбросок от вашего заклинания с уроном: кости хитов (столько, каков круг заклинания) прибавляются к его урону' }],
    ['red', 'Адепт Красных одежд', 'Adept of the Red Robes', 32, 'lunitari', ['illusion', 'transmutation'],
      pbUses('magical-balance', 'free', { when: ['miss', 'fail-check'], hook: 'roll-twenty', to: 10, note: 'на к20 атаки или проверки выпало 9 или меньше: считать выпавшее 10' })],
    ['white', 'Адепт Белых одежд', 'Adept of the White Robes', 32, 'solinari', ['abjuration', 'divination'],
      { id: 'protective-ward', cost: 'reaction', when: ['damage', 'ally-damage'], range: 30, pay: [{ slot: 1 }], roll: `(slot)d6 + mod.${HIGH_SORCERY_AB}`, less: 'roll', note: 'вы или существо в 30 футах получает урон: потратить ячейку — урон уменьшается на к6 за каждый круг ячейки + модификатор характеристики заклинаний' }],
  ].map(([color, n, en, page, moon, school, act]) => ({
    id: `adept-of-the-${color}-robes`, n, en, book: 'dsotdq', page, pre: { lvl: 4, has: [`high-sorcery-${moon}`] },
    choose: [spellPick(`adept-of-the-${color}-robes-spell`, 'Заклинание II круга', { lists: ALL_LISTS, lvl: [2], school }, { ab: HIGH_SORCERY_AB, use: 'long', slots: true })],
    acts: [act],
  })),
  {
    id: 'divinely-favored', n: 'Любимец богов', en: 'Divinely Favored', book: 'dsotdq', page: 32, pre: { lvl: 4 },
    choose: [
      abPick('divinely-favored-ab'),
      spellPick('divinely-favored-cantrip', 'Заговор жреца', { lists: ['cleric'], lvl: [0] }, { ab: '$divinely-favored-ab.ab' }),
      {
        id: 'divinely-favored-alignment', n: 'Мировоззрение',
        from: {
          opts: [['good', 'Доброе', 'cleric'], ['neutral', 'Нейтральное', 'druid'], ['evil', 'Злое', 'warlock']].map(([id, n, list]) => ({
            id: `divinely-favored-${id}`, n,
            choose: [spellPick(`divinely-favored-${id}-spell`, 'Заклинание I круга', { lists: [list], lvl: [1] }, { ab: '$divinely-favored-ab.ab', use: 'long', slots: true })],
          })),
        },
      },
    ],
    spells: [sp('augury', '$divinely-favored-ab.ab', 'long', true)],
    note: 'священный символ — фокусировка для заклинаний на выбранной характеристике',
  },
  { id: 'squire-of-solamnia', n: 'Оруженосец рыцаря Соламнии', en: 'Squire of Solamnia', book: 'dsotdq', page: 34,
    pre: { or: [{ cls: ['fighter', 'paladin'] }, { bg: ['knight-of-solamnia'] }] },
    res: [{ id: 'precise-strike', n: 'Точный удар', max: 'pb', on: 'long' }],
    acts: [
      // использование тратится только при попадании: сначала преимущество на атаку, потом кость к урону
      { id: 'precise-strike-aim', n: 'Точный удар: преимущество', cost: 'free', turnOnce: 'precise-strike-aim', pay: [{ res: 'precise-strike', keep: true }], range: 'self', eff: { id: 'precise-strike-aim', dur: '1 round', end: 'turn-start', mods: [{ k: 'adv.attack', if: 'atk:weapon', once: 'attack' }] }, note: 'раз в ход: эта атака оружием с преимуществом; использование тратится, только если она попала' },
      { id: 'precise-strike-hit', n: 'Точный удар: урон', cost: 'free', when: 'my-hit', if: 'act:precise-strike-aim & atk:weapon', turnOnce: 'precise-strike', pay: [{ res: 'precise-strike' }], dmg: [{ d: '1d8', t: 'weapon' }], note: 'если попала атака, которую вы сделали с этим преимуществом' },
    ],
    note: `сесть на скакуна или сойти с него стоит 5 футов движения; ${ORDERS}` },
  { id: 'knight-of-the-crown', n: 'Рыцарь Короны', en: 'Knight of the Crown', book: 'dsotdq', page: 32, pre: { lvl: 4, has: ['squire-of-solamnia'] }, asi: half('str', 'dex', 'con'),
    acts: [pbUses('commanding-rally', 'bonus', { range: 30, roll: '1d8', note: 'союзник, который видит или слышит вас, реакцией делает одну атаку оружием; при попадании к урону +к8' })],
    note: ORDERS },
  { id: 'knight-of-the-rose', n: 'Рыцарь Розы', en: 'Knight of the Rose', book: 'dsotdq', page: 33, pre: { lvl: 4, has: ['squire-of-solamnia'] }, asi: half('con', 'wis', 'cha'),
    acts: [pbUses('bolstering-rally', 'bonus', { range: 30, tgt: { n: 1, self: true }, thp: '1d8 + pb + mod.$knight-of-the-rose', note: 'существо, которое видите (можно себя), если оно видит или слышит вас' })],
    note: ORDERS },
  { id: 'knight-of-the-sword', n: 'Рыцарь Меча', en: 'Knight of the Sword', book: 'dsotdq', page: 33, pre: { lvl: 4, has: ['squire-of-solamnia'] }, asi: half('int', 'wis', 'cha'),
    acts: [pbUses('demoralizing-strike', 'free', { when: 'my-hit', if: 'atk:weapon', turnOnce: 'demoralizing-strike', save: { ab: 'wis', dc: '8 + pb + mod.$knight-of-the-sword' }, cond: [{ id: 'frightened', dur: 'next-turn-end' }], note: 'раз в ход после попадания атакой оружием; при успехе спасброска у цели помеха на следующую атаку до конца её следующего хода' })],
    note: ORDERS },

  // ——— Сигил и Внешние земли ———
  {
    id: 'scion-of-the-outer-planes', n: 'Наследник внешних планов', en: 'Scion of the Outer Planes', book: 'sato', page: 12,
    choose: [
      abPick('scion-of-the-outer-planes-ab'),
      {
        id: 'scion-of-the-outer-planes-plane', n: 'Внешний План',
        from: {
          opts: PLANES.map(([id, n, en, res, spell]) => ({
            id: `scion-${id}`, n, en, mods: [{ k: `res.${res}` }], spells: [{ ...cantrip(spell, SCION_AB), alter: [{ k: 'comp', v: 'ME' }] }],
          })),
        },
      },
    ],
    note: 'заговор черты — без материальных компонентов',
  },
  { id: 'agent-of-order', n: 'Агент Порядка', en: 'Agent of Order', book: 'sato', page: 10, pre: { lvl: 4, has: ['scion-lawful'] }, asi: half(...AB6),
    acts: [pbUses('stasis-strike', 'free', { when: 'my-dmg', turnOnce: 'stasis-strike', range: 60, dmg: [{ d: '1d8', t: 'force' }], save: { ab: 'wis', dc: `8 + pb + mod.${SCION_AB}`, full: true }, cond: [{ id: 'restrained', dur: '1 round' }], note: 'раз в ход, раня существо, которое вы видите; опутано при провале до начала вашего следующего хода' })] },
  { id: 'baleful-scion', n: 'Зловещий наследник', en: 'Baleful Scion', book: 'sato', page: 10, pre: { lvl: 4, has: ['scion-evil'] }, asi: half(...AB6),
    acts: [pbUses('grasp-of-avarice', 'free', { when: 'my-dmg', turnOnce: 'grasp-of-avarice', range: 60, dmg: [{ d: '1d6 + pb', t: 'necro' }], drain: 'all', note: 'раз в ход, раня существо, которое вы видите; вы восстанавливаете столько хитов, сколько некротического урона нанесли' })] },
  { id: 'cohort-of-chaos', n: 'Когорта Хаоса', en: 'Cohort of Chaos', book: 'sato', page: 10, pre: { lvl: 4, has: ['scion-chaotic'] }, asi: half(...AB6),
    acts: [{
      id: 'chaotic-flare', n: 'Хаотическая вспышка', cost: 'free', when: 'edge', spot: 'door', if: '!act:chaotic-flare', tgt: { self: 'only' }, roll: '1d4',
      table: FLARES.map((a, i) => [i + 1, i + 1, a.n, a.id]),
      eff: { id: 'chaotic-flare', dur: 'next-turn-end', rows: 'one', acts: FLARES },
      note: 'на к20 своей атаки или своего спасброска выпало 1 или 20; пока вспышка действует, новой не будет',
    }],
    note: 'выпало 1 или 20 на к20 атаки или спасброска: к4 по таблице хаотических вспышек (ярость боя, поле помех 1к8 силовым полем, телепорт вместо ходьбы, воющие ветра — помеха спасброскам Мудрости в 15 футах); вспышка до конца следующего хода, новая — только после неё' },
  { id: 'outlands-envoy', n: 'Посол Внешних земель', en: 'Outlands Envoy', book: 'sato', page: 10, pre: { lvl: 4, has: ['scion-outlands'] }, asi: half(...AB6),
    spells: [sp('misty-step', SCION_AB, 'long', true), { ...sp('tongues', SCION_AB, 'long', true), alter: [{ k: 'comp', v: 'ME' }] }],
    note: '«Языки» этой чертой — без материальных компонентов' },
  { id: 'righteous-heritor', n: 'Праведный наследник', en: 'Righteous Heritor', book: 'sato', page: 11, pre: { lvl: 4, has: ['scion-good'] }, asi: half(...AB6),
    acts: [pbUses('soothe-pain', 'reaction', { when: ['damage', 'ally-damage'], range: 30, roll: '1d10 + pb', less: 'roll', note: 'вы или существо в 30 футах получает урон: урон меньше на выпавшее' })] },
  { id: 'planar-wanderer', n: 'Планарный странник', en: 'Planar Wanderer', book: 'sato', page: 11, pre: { lvl: 4, has: ['scion-of-the-outer-planes'] },
    choose: [{ id: 'planar-adaptation', n: 'Сопротивление до следующего продолжительного отдыха', from: { dmg: ['acid', 'cold', 'fire'] }, swap: 'long' }],
    mods: [{ k: 'res.$planar-adaptation' }],
    acts: [
      { id: 'portal-cracker', n: 'Взлом портала', cost: 'action', check: { skill: 'arcana', dc: 20 }, note: 'портал в 5 футах, о котором вы знаете: успех — открыт или закрыт на 1 час и без ключа; ключ снова подействует, только если его владелец действием пройдёт Магию Сл 20' },
      { id: 'portal-cracker-fail', n: 'Взлом портала: провал', cost: 'free', tgt: { self: 'only' }, hurts: { d: '3d8', t: 'psy' }, note: 'проверка провалена: 3к8 психической энергией вам, и с этим порталом до продолжительного отдыха больше не выйдет' },
      { id: 'portal-sense', n: 'Чувство порталов', cost: 'action', range: 'self', area: { shape: 'sphere', size: 30 }, use: { n: 1, on: 'long' }, note: 'где порталы в 30 футах, не за полным укрытием; снова — после продолжительного отдыха; не нашли ни одного — использование не тратится, верните его' },
    ],
    note: 'сопротивление выбирается заново после каждого продолжительного отдыха; портал в 5 футах: действием и проверкой Магии Сл 20 открыть или закрыть на час (провал — 3к8 психической энергией); знаете направление к последнему порталу; действием найти порталы в 30 футах (раз за отдых)' },
];
