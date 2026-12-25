// Фамильяры, скакуны и спутники классов (призванные, волна 2, ядро): существа, которых нет среди зверей.
// Фамильяры Договора цепи (бес, псевдодракон, квазит, спрайт), высшие скакуны не звери (грифон, пегас, перитон),
// звери Первичного спутника следопыта («Котёл Таши»: суши, моря, неба — цифры от уровня следопыта и бонуса мастерства).
// Цифры: SRD 5.1 (CC-BY-4.0) и «Бестиарий» 2014 (перитон не из SRD), «Котёл Таши» для зверей следопыта; сверено
// с английским оригиналом (зеркало 5etools: bestiary-mm.json, bestiary-tce.json). Тексты свои.
// Звери ПО 2 для Поиска высшего скакуна (носорог, саблезубый тигр) — в beasts-big.js (тред зверей второй волны).

const MAGIC_RES = (/** @type {string} */ id) => ({ id, prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски от заклинаний и другой магии; фамильяр в 10 футах от хозяина делит это с ним' });
const FLYBY = (/** @type {string} */ id) => ({ id, n: 'Облёт', note: 'вылетая из досягаемости врага, не провоцирует атаку' });
const PRIMAL_BOND = (/** @type {string} */ id) => ({ id, n: 'Первичная связь', note: 'к его проверкам характеристик и спасброскам прибавляется ваш бонус мастерства (уже в цифрах)' });

/** Спасброски и проверки зверя следопыта: модификатор + бонус мастерства («Первичная связь»). @param {Record<string, number>} ab */
const bondSaves = (ab) => Object.fromEntries(Object.entries(ab).map(([k, v]) => [k, `${Math.floor((v - 10) / 2)} + pb`]));

export const companions = [
  // ——— фамильяры Договора цепи ———
  {
    id: 'imp', n: 'Бес', en: 'Imp', book: 'mm', srd: true, size: 'tiny', type: 'fiend', sub: 'devil', align: 'le',
    ac: 13, hp: '3d4 + 3', hpAvg: 10, speed: { walk: 20, fly: 40 },
    ab: { str: 6, dex: 17, con: 13, int: 11, wis: 12, cha: 14 },
    skills: { deception: 4, insight: 3, persuasion: 4, stealth: 5 },
    res: ['cold'], imm: ['fire', 'poi'], cimm: ['poisoned'],
    senses: { darkvision: 120, pp: 11 }, langs: ['infernal', 'common'], cr: 1, xp: 200,
    traits: [
      { id: 'imp-devil-sight', n: 'Дьявольское зрение', note: 'магическая тьма не мешает его тёмному зрению' },
      MAGIC_RES('imp-magic-res'),
      { id: 'imp-nonmagic', prop: { nm: { but: 'silver' } }, n: 'Шкура исчадия', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия, кроме посеребрённого (говорит мастер)' },
    ],
    actions: [
      {
        id: 'imp-sting', n: 'Жало (укус в облике зверя)', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5,
        save: { ab: 'con', dc: 11, half: true }, dmg: [{ d: '1d4 + 3', t: 'pierce' }, { d: '3d6', t: 'poi', apart: true }],
        note: 'и спасбросок Телосложения Сл 11: 3к6 ядом, успех — половина',
      },
      { id: 'imp-shape', n: 'Перевёртыш', cost: 'action', note: 'принимает облик крысы (скорость 20), ворона (20, полёт 60) или паука (20, лазание 20) или возвращается в свой; цифры те же, кроме скорости; снаряжение не меняется' },
      { id: 'imp-invisible', n: 'Невидимость', cost: 'action', cond: [{ id: 'invisible' }], note: 'становится невидимым, пока не атакует или не прервётся его концентрация (как на заклинании)' },
    ],
  },
  {
    id: 'pseudodragon', n: 'Псевдодракон', en: 'Pseudodragon', book: 'mm', srd: true, size: 'tiny', type: 'dragon', align: 'ng',
    ac: 13, acNote: 'природный доспех', hp: '2d4 + 2', hpAvg: 7, speed: { walk: 15, fly: 60 },
    ab: { str: 6, dex: 15, con: 13, int: 10, wis: 12, cha: 10 },
    skills: { perception: 3, stealth: 4 },
    senses: { blindsight: 10, darkvision: 60, pp: 13 }, cr: 0.25, xp: 50,
    traits: [
      { id: 'pseudodragon-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:sight|hear|smell' }], note: 'преимущество на проверки Мудрости (Восприятие), если они полагаются на зрение, слух или обоняние' },
      MAGIC_RES('pseudodragon-magic-res'),
      { id: 'pseudodragon-telepathy', n: 'Простая телепатия', note: 'передаёт простые мысли, чувства и образы существу в 100 футах, которое понимает какой-нибудь язык; понимает Общий и Драконий, но не говорит' },
    ],
    actions: [
      { id: 'pseudodragon-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '1d4 + 2', t: 'pierce' }] },
      {
        id: 'pseudodragon-sting', n: 'Жало', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5,
        save: { ab: 'con', dc: 11 }, dmg: [{ d: '1d4 + 2', t: 'pierce' }], cond: [{ id: 'poisoned', dur: '1 h' }],
        note: 'и спасбросок Телосложения Сл 11 или отравлен на час; провал на 5 и больше — ещё и без сознания на час, пока не получит урон или его не растолкают действием',
      },
    ],
  },
  {
    id: 'quasit', n: 'Квазит', en: 'Quasit', book: 'mm', srd: true, size: 'tiny', type: 'fiend', sub: 'demon', align: 'ce',
    ac: 13, hp: '3d4', hpAvg: 7, speed: { walk: 40 },
    ab: { str: 5, dex: 17, con: 10, int: 7, wis: 10, cha: 10 },
    skills: { stealth: 5 },
    res: ['cold', 'fire', 'elec'], imm: ['poi'], cimm: ['poisoned'],
    senses: { darkvision: 120, pp: 10 }, langs: ['abyssal', 'common'], cr: 1, xp: 200,
    traits: [
      MAGIC_RES('quasit-magic-res'),
      { id: 'quasit-nonmagic', prop: { nm: {} }, n: 'Шкура исчадия', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' },
    ],
    actions: [
      {
        id: 'quasit-claw', n: 'Коготь (укус в облике зверя)', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5,
        save: { ab: 'con', dc: 10 }, dmg: [{ d: '1d4 + 3', t: 'pierce' }, { d: '2d4', t: 'poi', apart: true }], cond: [{ id: 'poisoned', dur: '1 min' }],
        note: 'и спасбросок Телосложения Сл 10: провал — 2к4 ядом и отравлен на минуту (повтор в конце каждого своего хода)',
      },
      {
        id: 'quasit-scare', n: 'Испуг', cost: 'action', range: 20, use: { n: 1, on: 'long' }, save: { ab: 'wis', dc: 10 }, cond: [{ id: 'frightened', dur: '1 min' }],
        note: 'раз в день: существо в 20 футах спасается Мудростью или испугано на минуту (повтор в конце своих ходов, с помехой, пока видит квазита)',
      },
      { id: 'quasit-shape', n: 'Перевёртыш', cost: 'action', note: 'принимает облик летучей мыши (скорость 10, полёт 40), многоножки (40, лазание 40) или жабы (40, плавание 40) или возвращается в свой; цифры те же, кроме скорости; снаряжение не меняется' },
      { id: 'quasit-invisible', n: 'Невидимость', cost: 'action', cond: [{ id: 'invisible' }], note: 'становится невидимым, пока не атакует, не пугает или не прервётся его концентрация' },
    ],
  },
  {
    id: 'sprite', n: 'Спрайт', en: 'Sprite', book: 'mm', srd: true, size: 'tiny', type: 'fey', align: 'ng',
    ac: 15, acNote: 'кожаный доспех', hp: '1d4', hpAvg: 2, speed: { walk: 10, fly: 40 },
    ab: { str: 3, dex: 18, con: 10, int: 14, wis: 13, cha: 11 },
    skills: { perception: 3, stealth: 8 },
    senses: { pp: 13 }, langs: ['common', 'elvish', 'sylvan'], cr: 0.25, xp: 50,
    actions: [
      { id: 'sprite-longsword', n: 'Длинный меч', cost: 'action', atk: 'melee-weapon', hit: 2, reach: 5, dmg: [{ d: '1', t: 'slash' }] },
      {
        id: 'sprite-shortbow', n: 'Короткий лук', cost: 'action', atk: 'ranged-weapon', hit: 6, range: 40,
        save: { ab: 'con', dc: 10 }, dmg: [{ d: '1', t: 'pierce' }], cond: [{ id: 'poisoned', dur: '1 min' }],
        note: 'дальность 40/160 футов; и спасбросок Телосложения Сл 10 или отравлен на минуту; выпало 5 и меньше — ещё и без сознания, пока не получит урон или его не растолкают действием',
      },
      { id: 'sprite-heart-sight', n: 'Взгляд в сердце', cost: 'action', range: 'touch', save: { ab: 'cha', dc: 10 }, note: 'касанием узнаёт, что существо чувствует сейчас; провал спасброска Харизмы — ещё и его мировоззрение (небожители, исчадия и нежить проваливают сами)' },
      { id: 'sprite-invisible', n: 'Невидимость', cost: 'action', cond: [{ id: 'invisible' }], note: 'становится невидимым, пока не атакует, не наложит заклинание или не прервётся его концентрация' },
    ],
  },

  // ——— Поиск высшего скакуна: не звери ———
  {
    id: 'griffon', n: 'Грифон', en: 'Griffon', book: 'mm', srd: true, size: 'large', type: 'monstrosity', align: 'none',
    ac: 12, hp: '7d10 + 21', hpAvg: 59, speed: { walk: 30, fly: 80 },
    ab: { str: 18, dex: 15, con: 16, int: 2, wis: 13, cha: 8 },
    skills: { perception: 5 },
    senses: { darkvision: 60, pp: 15 }, cr: 2, xp: 450,
    traits: [{ id: 'griffon-keen-sight', n: 'Острое зрение', mods: [{ k: 'adv.skill-perception', if: 'sense:sight' }], note: 'преимущество на проверки Мудрости (Восприятие), если они полагаются на зрение' }],
    actions: [
      { id: 'griffon-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'griffon-beak', n: 1 }, { a: 'griffon-claws', n: 1 }], note: 'клюв и когти' },
      { id: 'griffon-beak', n: 'Клюв', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d8 + 4', t: 'pierce' }] },
      { id: 'griffon-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '2d6 + 4', t: 'slash' }] },
    ],
  },
  {
    id: 'pegasus', n: 'Пегас', en: 'Pegasus', book: 'mm', srd: true, size: 'large', type: 'celestial', align: 'cg',
    ac: 12, hp: '7d10 + 21', hpAvg: 59, speed: { walk: 60, fly: 90 },
    ab: { str: 18, dex: 15, con: 16, int: 10, wis: 15, cha: 13 },
    saves: { dex: 4, wis: 4, cha: 3 }, skills: { perception: 6 },
    senses: { pp: 16 }, cr: 2, xp: 450,
    traits: [{ id: 'pegasus-speech', n: 'Понимает речь', note: 'понимает Небесный, Общий, Эльфийский и Сильван, но не говорит' }],
    actions: [{ id: 'pegasus-hooves', n: 'Копыта', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '2d6 + 4', t: 'blunt' }] }],
  },
  {
    id: 'peryton', n: 'Перитон', en: 'Peryton', book: 'mm', size: 'medium', type: 'monstrosity', align: 'ce',
    ac: 13, acNote: 'природный доспех', hp: '6d8 + 6', hpAvg: 33, speed: { walk: 20, fly: 60 },
    ab: { str: 16, dex: 12, con: 13, int: 9, wis: 12, cha: 10 },
    skills: { perception: 5 },
    senses: { pp: 15 }, cr: 2, xp: 450,
    traits: [
      { id: 'peryton-dive', prop: { charge: { feet: 30, a: ['peryton-gore', 'peryton-talons'], dmg: [{ d: '2d8', t: 'pierce' }] } }, n: 'Атака с пике', note: 'летит и пикирует к цели не меньше 30 футов по прямой, затем попадает рукопашной атакой: ещё 2к8 колющего урона' },
      FLYBY('peryton-flyby'),
      { id: 'peryton-keen', n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: 'sense:sight|smell' }], note: 'преимущество на проверки Мудрости (Восприятие), если они полагаются на зрение или обоняние' },
      { id: 'peryton-nonmagic', prop: { nm: {} }, n: 'Крепкая шкура', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер); понимает Общий и Эльфийский, но не говорит' },
    ],
    actions: [
      { id: 'peryton-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'peryton-gore', n: 1 }, { a: 'peryton-talons', n: 1 }], note: 'рога и когти' },
      { id: 'peryton-gore', n: 'Рога', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'pierce' }] },
      { id: 'peryton-talons', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d4 + 3', t: 'pierce' }] },
    ],
  },

  // ——— Первичный спутник следопыта («Котёл Таши», Повелитель зверей) ———
  {
    id: 'beast-of-the-land', n: 'Земной зверь', en: 'Beast of the Land', book: 'tce', size: 'medium', type: 'beast', align: 'none',
    ac: '13 + pb', acNote: 'природный доспех', hp: '5 + 5 * lvl.ranger', hd: '(lvl.ranger)d8', speed: { walk: 40, climb: 40 },
    ab: { str: 14, dex: 14, con: 15, int: 8, wis: 14, cha: 11 },
    saves: bondSaves({ str: 14, dex: 14, con: 15, int: 8, wis: 14, cha: 11 }),
    senses: { darkvision: 60, pp: 12 }, cr: null, pb: 'pb',
    traits: [
      { id: 'land-charge', prop: { charge: { a: ['land-maul'], dmg: [{ d: '1d6', t: 'slash' }], save: { ab: 'str', dc: 'spell' }, cond: ['prone'] } }, n: 'Натиск', note: 'пробежал к цели не меньше 20 футов по прямой и попал Растерзанием в этот же ход: ещё 1к6 рубящего; существо спасается Силой против вашей Сл заклинаний или падает ничком' },
      PRIMAL_BOND('land-bond'),
    ],
    actions: [{ id: 'land-maul', n: 'Растерзание', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d8 + 2 + pb', t: 'slash' }] }],
    note: 'понимает языки, которые знаете вы',
  },
  {
    id: 'beast-of-the-sea', n: 'Морской зверь', en: 'Beast of the Sea', book: 'tce', size: 'medium', type: 'beast', align: 'none',
    ac: '13 + pb', acNote: 'природный доспех', hp: '5 + 5 * lvl.ranger', hd: '(lvl.ranger)d8', speed: { walk: 5, swim: 60 },
    ab: { str: 14, dex: 14, con: 15, int: 8, wis: 14, cha: 11 },
    saves: bondSaves({ str: 14, dex: 14, con: 15, int: 8, wis: 14, cha: 11 }),
    senses: { darkvision: 60, pp: 12 }, cr: null, pb: 'pb',
    traits: [{ id: 'sea-amphibious', n: 'Амфибия', note: 'дышит и воздухом, и водой' }, PRIMAL_BOND('sea-bond')],
    actions: [{
      id: 'sea-strike', n: 'Связывающий удар', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5,
      dmg: [{ d: '1d6 + 2 + pb', t: ['pierce', 'blunt'] }], cond: [{ id: 'grappled' }],
      note: 'колющий или дробящий на выбор; цель схвачена (освободиться — Сл ваших заклинаний); пока держит, этой атакой другую цель не бьёт',
    }],
    note: 'понимает языки, которые знаете вы',
  },
  {
    id: 'beast-of-the-sky', n: 'Небесный зверь', en: 'Beast of the Sky', book: 'tce', size: 'small', type: 'beast', align: 'n',
    ac: '13 + pb', acNote: 'природный доспех', hp: '4 + 4 * lvl.ranger', hd: '(lvl.ranger)d6', speed: { walk: 10, fly: 60 },
    ab: { str: 6, dex: 16, con: 13, int: 8, wis: 14, cha: 11 },
    saves: bondSaves({ str: 6, dex: 16, con: 13, int: 8, wis: 14, cha: 11 }),
    senses: { darkvision: 60, pp: 12 }, cr: null, pb: 'pb',
    traits: [FLYBY('sky-flyby'), PRIMAL_BOND('sky-bond')],
    actions: [{ id: 'sky-shred', n: 'Раздирание', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d4 + 3 + pb', t: 'slash' }] }],
    note: 'понимает языки, которые знаете вы',
  },
];

/** Облики Поиска фамильяра (PHB): звери. */
export const FAMILIAR_FORMS = ['bat', 'cat', 'crab', 'frog', 'hawk', 'lizard', 'octopus', 'owl', 'poisonous-snake', 'quipper', 'rat', 'raven', 'sea-horse', 'spider', 'weasel'];
/** Кого книги разрешают звать фамильяром с согласия мастера (об этом говорит сама особенность существа). */
export const RARE_FAMILIARS = ['almiraj', 'flying-monkey', 'tressym', 'abyssal-chicken'];
/** Облики, которые добавляет Договор цепи колдуна. */
export const CHAIN_FORMS = ['imp', 'pseudodragon', 'quasit', 'sprite'];
/** Черта «Талисман Стриксхейвена»: дух-статуя, элементаль искусства, фрактал, чернильник и вредитель (fey-more.js и соседние файлы). */
export const MASCOT_FORMS = ['spirit-statue-mascot', 'art-elemental-mascot', 'fractal-mascot', 'inkling-mascot', 'pest-mascot'];
/** Поиск скакуна (PHB). */
export const STEED_FORMS = ['warhorse', 'pony', 'camel', 'elk', 'mastiff'];
