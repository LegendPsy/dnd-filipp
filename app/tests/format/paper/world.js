// Бумажные правила: расы, предыстории, черта, состояния. Редакция 2014, сверено с dnd.su.

const ANCESTRY = [
  ['black', 'Чёрный', 'acid', 'line', 'dex'], ['blue', 'Синий', 'elec', 'line', 'dex'], ['brass', 'Латунный', 'fire', 'line', 'dex'],
  ['bronze', 'Бронзовый', 'elec', 'line', 'dex'], ['copper', 'Медный', 'acid', 'line', 'dex'], ['gold', 'Золотой', 'fire', 'cone', 'dex'],
  ['green', 'Зелёный', 'poi', 'cone', 'con'], ['red', 'Красный', 'fire', 'cone', 'dex'], ['silver', 'Серебряный', 'cold', 'cone', 'con'],
  ['white', 'Белый', 'cold', 'cone', 'con'],
];

export const races = [
  {
    id: 'tiefling', n: 'Тифлинг', en: 'Tiefling', book: 'phb', page: 42, srd: true,
    size: 'medium', type: 'humanoid', speed: { walk: 30 }, asi: { cha: 2, int: 1 }, langs: ['common', 'infernal'],
    feats: [
      { id: 'tiefling-darkvision', n: 'Тёмное зрение', mods: [{ k: 'sense.darkvision', v: 60 }] },
      { id: 'hellish-resistance', n: 'Адское сопротивление', mods: [{ k: 'res.fire' }] },
      {
        id: 'infernal-legacy', n: 'Дьявольское наследие',
        spells: [
          { id: 'thaumaturgy', how: 'innate', ab: 'cha' },
          { id: 'hellish-rebuke', how: 'innate', ab: 'cha', at: 3, slot: 2, use: { n: 1, on: 'long' } },
          { id: 'darkness', how: 'innate', ab: 'cha', at: 5, use: { n: 1, on: 'long' } },
        ],
      },
    ],
  },
  {
    id: 'dragonborn', n: 'Драконорождённый', en: 'Dragonborn', book: 'phb', page: 32, srd: true,
    size: 'medium', type: 'humanoid', speed: { walk: 30 }, asi: { str: 2, cha: 1 }, langs: ['common', 'draconic'],
    choose: [{
      id: 'dragon-ancestry', n: 'Драконье происхождение',
      from: {
        opts: ANCESTRY.map(([id, n, dmg, shape, save]) => ({
          id, n, data: { dmg, save, area: shape === 'line' ? { shape: 'line', size: 30, w: 5 } : { shape: 'cone', size: 15 } },
        })),
      },
    }],
    feats: [
      {
        id: 'breath-weapon', n: 'Оружие дыхания',
        acts: [{
          id: 'breath-weapon', cost: 'action', use: { n: 1, on: 'short' }, range: 'self', area: '$dragon-ancestry.area',
          save: { ab: '$dragon-ancestry.save', dc: '8 + mod.con + pb', half: true },
          dmg: [{ d: '(step(lvl, 1:2, 6:3, 11:4, 16:5))d6', t: '$dragon-ancestry.dmg' }],
        }],
      },
      { id: 'draconic-resistance', n: 'Сопротивление урону', mods: [{ k: 'res.$dragon-ancestry.dmg' }] },
    ],
  },
  {
    id: 'half-orc', n: 'Полуорк', en: 'Half-Orc', book: 'phb', page: 40, srd: true,
    size: 'medium', type: 'humanoid', speed: { walk: 30 }, asi: { str: 2, con: 1 }, langs: ['common', 'orc'],
    feats: [
      { id: 'half-orc-darkvision', n: 'Тёмное зрение', mods: [{ k: 'sense.darkvision', v: 60 }] },
      { id: 'menacing', n: 'Угрожающий вид', mods: [{ k: 'skill.prof.intimidation' }] },
      { id: 'relentless-endurance', n: 'Непоколебимая стойкость', acts: [{ id: 'relentless-endurance', cost: 'auto', when: 'zero', use: { n: 1, on: 'long' }, hook: 'relentless' }] },
      { id: 'savage-attacks', n: 'Свирепые атаки', mods: [{ k: 'crit.dice', v: 1, if: 'atk:melee & atk:weapon' }] },
    ],
  },
  {
    id: 'elf', n: 'Эльф', en: 'Elf', book: 'phb', page: 21, srd: true,
    size: 'medium', type: 'humanoid', speed: { walk: 30 }, asi: { dex: 2 }, langs: ['common', 'elvish'],
    feats: [
      { id: 'elf-darkvision', n: 'Тёмное зрение', mods: [{ k: 'sense.darkvision', v: 60 }] },
      { id: 'keen-senses', n: 'Обострённые чувства', mods: [{ k: 'skill.prof.perception' }] },
      { id: 'fey-ancestry', n: 'Наследие фей', mods: [{ k: 'adv.save', if: 'vs:charmed' }, { k: 'immune.sleep-magic' }] },
      { id: 'trance', n: 'Транс', note: 'продолжительный отдых за 4 часа медитации' },
    ],
    subs: [{
      id: 'wood', n: 'Лесной эльф', en: 'Wood Elf', asi: { wis: 1 }, speed: { walk: 35 },
      feats: [
        {
          id: 'elf-weapon-training', n: 'Владение эльфийским оружием',
          mods: ['longsword', 'shortsword', 'shortbow', 'longbow'].map((w) => ({ k: `prof.weapon.${w}` })),
        },
        { id: 'mask-of-the-wild', n: 'Маскировка в дикой местности', note: 'прятаться при слабой природной заслонённости' },
      ],
    }],
  },
];

export const backgrounds = [
  {
    id: 'charlatan', n: 'Шарлатан', en: 'Charlatan', book: 'phb', page: 128,
    skills: ['deception', 'sleight'], tools: ['disguise-kit', 'forgery-kit'],
    equip: [{ id: 'fine-clothes' }, { id: 'disguise-kit' }, { any: 'con-tool' }, { id: 'pouch' }], gold: '15 gp',
    feats: [{ id: 'false-identity', n: 'Ложная личность' }],
  },
  {
    id: 'sage', n: 'Мудрец', en: 'Sage', book: 'phb', page: 137, srd: false,
    skills: ['arcana', 'history'], choose: [{ id: 'sage-langs', n: 'Языки', from: { langs: 'any' }, count: 2 }],
    equip: [{ id: 'ink' }, { id: 'ink-pen' }, { name: 'Маленький нож' }, { name: 'Письмо от погибшего коллеги' }, { id: 'common-clothes' }, { id: 'pouch' }],
    gold: '10 gp',
    feats: [{ id: 'researcher', n: 'Исследователь' }],
  },
  {
    id: 'soldier', n: 'Солдат', en: 'Soldier', book: 'phb', page: 140,
    skills: ['athletics', 'intimidation'], tools: ['vehicles-land'],
    choose: [{ id: 'soldier-gaming', n: 'Игровой набор', from: { tools: 'gaming' } }],
    equip: [
      { name: 'Знак различия' }, { name: 'Трофей с павшего врага' },
      { or: [[{ id: 'dice-set' }], [{ id: 'playing-card-set' }]] }, { id: 'common-clothes' }, { id: 'pouch' },
    ],
    gold: '10 gp',
    feats: [{ id: 'military-rank', n: 'Воинское звание' }],
  },
  {
    id: 'hermit', n: 'Отшельник', en: 'Hermit', book: 'phb', page: 135,
    skills: ['medicine', 'religion'], tools: ['herbalism-kit'], choose: [{ id: 'hermit-lang', n: 'Язык', from: { langs: 'any' } }],
    equip: [{ name: 'Футляр для свитков с записями' }, { id: 'blanket' }, { id: 'common-clothes' }, { id: 'herbalism-kit' }], gold: '5 gp',
    feats: [{ id: 'discovery', n: 'Открытие' }],
  },
];

export const feats = [
  {
    id: 'war-caster', n: 'Боевой заклинатель', en: 'War Caster', book: 'phb', page: 170, pre: { cast: true },
    mods: [{ k: 'adv.conc' }, { k: 'cast.somatic.full' }, { k: 'cast.opportunity' }],
  },
  {
    id: 'elemental-adept', n: 'Стихийный адепт', en: 'Elemental Adept', book: 'phb', page: 166, pre: { cast: true }, again: true,
    choose: [{ id: 'elemental-adept-type', n: 'Вид урона', from: { dmg: ['acid', 'cold', 'fire', 'elec', 'snd'] } }],
    mods: [{ k: 'ignore.res.$elemental-adept-type' }, { k: 'dmg.die.min', v: 2, if: 'spell & type:$elemental-adept-type' }],
  },
  {
    id: 'observant', n: 'Наблюдательный', en: 'Observant', book: 'phb', page: 168, asi: { from: ['int', 'wis'], n: 1 },
    mods: [{ k: 'passive.perception', v: 5 }, { k: 'passive.investigation', v: 5 }],
  },
];

/** Состояния: что делают с бросками. Пометка if с ask — экран спрашивает или подсказывает. */
export const conditions = [
  { id: 'blinded', n: 'Ослеплённый', book: 'phb', mods: [{ k: 'dis.attack' }, { k: 'adv.attacked' }], note: 'проверки, требующие зрения, проваливаются' },
  { id: 'charmed', n: 'Очарованный', book: 'phb', note: 'не атакует очаровавшего; тот с преимуществом в общении' },
  { id: 'deafened', n: 'Оглохший', book: 'phb', note: 'проверки, требующие слуха, проваливаются' },
  { id: 'frightened', n: 'Испуганный', book: 'phb', mods: [{ k: 'dis.check', if: 'sense:sight' }, { k: 'dis.attack', if: 'sense:sight' }], note: 'не приближается к источнику страха' },
  { id: 'grappled', n: 'Схваченный', book: 'phb', mods: [{ k: 'speed.mul', v: 0 }] },
  { id: 'incapacitated', n: 'Недееспособный', book: 'phb', mods: [{ k: 'no.action' }, { k: 'no.reaction' }] },
  { id: 'invisible', n: 'Невидимый', book: 'phb', mods: [{ k: 'adv.attack' }, { k: 'dis.attacked' }] },
  {
    id: 'paralyzed', n: 'Парализованный', book: 'phb', implies: ['incapacitated'],
    mods: [{ k: 'no.move' }, { k: 'no.speech' }, { k: 'save.fail.str' }, { k: 'save.fail.dex' }, { k: 'adv.attacked' }, { k: 'crit.taken.near' }],
  },
  {
    id: 'petrified', n: 'Окаменевший', book: 'phb', implies: ['incapacitated'],
    mods: [{ k: 'no.move' }, { k: 'no.speech' }, { k: 'save.fail.str' }, { k: 'save.fail.dex' }, { k: 'adv.attacked' }, { k: 'res.all' }, { k: 'cimm.poisoned' }, { k: 'immune.disease' }],
  },
  { id: 'poisoned', n: 'Отравленный', book: 'phb', mods: [{ k: 'dis.attack' }, { k: 'dis.check' }] },
  {
    id: 'prone', n: 'Сбитый с ног', book: 'phb',
    mods: [{ k: 'dis.attack' }, { k: 'adv.attacked', if: 'near:5' }, { k: 'dis.attacked', if: '!near:5' }], note: 'встать — половина скорости',
  },
  { id: 'restrained', n: 'Опутанный', book: 'phb', mods: [{ k: 'speed.mul', v: 0 }, { k: 'adv.attacked' }, { k: 'dis.attack' }, { k: 'dis.save-dex' }] },
  { id: 'stunned', n: 'Ошеломлённый', book: 'phb', implies: ['incapacitated'], mods: [{ k: 'no.move' }, { k: 'save.fail.str' }, { k: 'save.fail.dex' }, { k: 'adv.attacked' }] },
  {
    id: 'unconscious', n: 'Бессознательный', book: 'phb', implies: ['incapacitated', 'prone'],
    mods: [{ k: 'no.move' }, { k: 'no.speech' }, { k: 'save.fail.str' }, { k: 'save.fail.dex' }, { k: 'adv.attacked' }, { k: 'crit.taken.near' }],
  },
  {
    id: 'exhaustion', n: 'Истощение', book: 'phb',
    steps: [
      [{ k: 'dis.check' }],
      [{ k: 'speed.mul', v: 0.5 }],
      [{ k: 'dis.attack' }, { k: 'dis.save' }],
      [{ k: 'hp.max.mul', v: 0.5 }],
      [{ k: 'speed.mul', v: 0 }],
      [],
    ],
    note: 'ступени складываются; на 6 — смерть',
  },
];
