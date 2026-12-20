// Цифры листа четырёх бумажных героев, посчитанные руками по правилам 2014 (не программой).
// «откуда» — короткий расчёт. Тесты формата (A3) сверяют то, что считает сам формат: характеристики, ячейки, сколько выбрано.
// Остальное — КД, хиты, спасброски, навыки, атаки — проверит ядро (A4) теми же числами.
// Порядок навыков как в dict.SKILLS.

export const expected = {
  A: {
    name: 'Искра: тифлинг, чародей Дикой магии 2',
    scores: { str: 8, dex: 14, con: 14, int: 11, wis: 10, cha: 17 }, // покупка 27 очков + тифлинг (Хар +2, Инт +1)
    mods: { str: -1, dex: 2, con: 2, int: 0, wis: 0, cha: 3 },
    pb: 2,
    hpMax: 14, // 6 + 2 на 1 уровне; 4 (среднее к6) + 2 на 2 уровне
    ac: 12, // без доспеха: 10 + Лов 2
    init: 2,
    speed: { walk: 30 },
    senses: { darkvision: 60 },
    res: ['fire'],
    langs: ['common', 'infernal'],
    saves: { str: -1, dex: 2, con: 4, int: 0, wis: 0, cha: 5 }, // владение Тел и Хар: +2
    skills: {
      athletics: -1, acrobatics: 2, sleight: 4, stealth: 2, arcana: 2, history: 0, investigation: 0, nature: 0, religion: 0,
      animals: 0, insight: 0, medicine: 0, perception: 0, survival: 0, deception: 5, intimidation: 3, performance: 3, persuasion: 5,
    }, // владение: Магия, Убеждение (класс), Обман, Ловкость рук (шарлатан)
    passive: { perception: 10 },
    spell: { ab: 'cha', dc: 13, atk: 5, slots: [3], cantrips: 4, known: 3 }, // Сл 8 + 2 + 3; ещё «Чудотворство» от расы
    res_max: { 'sorcery-points': 2, 'tides-of-chaos': 1 },
    attacks: [
      { with: 'dagger', hit: 4, dmg: '1d4 + 2', t: 'pierce' }, // фехтовальное: Лов
      { with: 'light-crossbow', hit: 4, dmg: '1d8 + 2', t: 'pierce' },
      { with: 'fire-bolt', hit: 5, dmg: '1d10', t: 'fire' }, // заговор: 1 ступень до 5 уровня персонажа
      { with: 'chaos-bolt', hit: 5, dmg: '2d8 + 1d6', t: 'roll' },
    ],
    plan: [[], ['sorcerer-skills:2', 'sorcerer-cantrips:4', 'sorcerer-spells:2'], ['sorcerer-spells:1']],
  },

  B: {
    name: 'Сайрекс: драконорождённый, чародей драконьей крови 10',
    scores: { str: 12, dex: 13, con: 14, int: 12, wis: 8, cha: 18 }, // стандартный набор + раса (Сил +2, Хар +1) + Хар +2 на 4 уровне
    mods: { str: 1, dex: 1, con: 2, int: 1, wis: -1, cha: 4 },
    pb: 4,
    hpMax: 72, // 6 + 2; 9 × (4 + 2) = 54; Драконья устойчивость +10
    ac: 15, // 13 + Лов 1 (Драконья устойчивость) + Кольцо защиты 1; с «Ускорением» 17
    init: 1,
    speed: { walk: 30 }, // с «Ускорением» 60
    res: ['fire'], // красный дракон
    langs: ['common', 'draconic', 'elvish', 'primordial'],
    saves: { str: 2, dex: 2, con: 7, int: 2, wis: 0, cha: 9 }, // владение Тел и Хар: +4; кольцо +1 ко всем
    skills: {
      athletics: 1, acrobatics: 1, sleight: 1, stealth: 1, arcana: 5, history: 5, investigation: 1, nature: 1, religion: 1,
      animals: -1, insight: 3, medicine: -1, perception: -1, survival: -1, deception: 4, intimidation: 4, performance: 4, persuasion: 8,
    }, // владение: Проницательность, Убеждение (класс), Магия, История (мудрец)
    passive: { perception: 9 },
    spell: { ab: 'cha', dc: 16, atk: 8, slots: [4, 3, 3, 3, 2], cantrips: 6, known: 11 },
    res_max: { 'sorcery-points': 10, 'breath-weapon': 1 },
    breath: { dc: 14, dmg: '3d6', t: 'fire', area: { shape: 'cone', size: 15 } }, // Сл 8 + Тел 2 + 4; 3к6 с 6 уровня
    attacks: [
      { with: 'quarterstaff', hit: 5, dmg: '1d6 + 1', t: 'blunt' },
      { with: 'fire-bolt', hit: 8, dmg: '2d10 + 4', t: 'fire' }, // 2 ступень заговора; Родство со стихией +Хар к огню
      { with: 'fireball', dc: 16, dmg: '8d6 + 4', t: 'fire' },
    ],
    feats: ['war-caster'],
    metamagic: ['quickened', 'twinned', 'subtle'],
    known: ['shield', 'magic-missile', 'scorching-ray', 'misty-step', 'fireball', 'absorb-elements', 'counterspell', 'greater-invisibility', 'wall-of-fire', 'summon-draconic-spirit', 'haste'],
  },

  C: {
    name: 'Гром: полуорк, воин Мастер боевых искусств 5',
    scores: { str: 18, dex: 14, con: 17, int: 8, wis: 10, cha: 8 }, // покупка 27 + раса (Сил +2, Тел +1) + Сил +1, Тел +1 на 4 уровне
    mods: { str: 4, dex: 2, con: 3, int: -1, wis: 0, cha: -1 },
    pb: 3,
    hpMax: 48, // 10 + 3; 7 + 3; 6 + 3; 4 + 3; 6 + 3
    ac: 19, // кольчуга 16 + щит 2 + Оборона 1
    init: 2,
    speed: { walk: 30 }, // Сила 18 ≥ 13 для кольчуги
    senses: { darkvision: 60 },
    langs: ['common', 'orc'],
    saves: { str: 7, dex: 2, con: 6, int: -1, wis: 0, cha: -1 },
    skills: {
      athletics: 7, acrobatics: 2, sleight: 2, stealth: 2, arcana: -1, history: -1, investigation: -1, nature: -1, religion: -1,
      animals: 0, insight: 3, medicine: 0, perception: 3, survival: 3, deception: -1, intimidation: 2, performance: -1, persuasion: -1,
    }, // Атлетика, Запугивание (солдат); Запугивание ещё раз от полуорка → замена на Восприятие; Выживание, Проницательность (класс)
    stealthDis: true, // кольчуга
    passive: { perception: 13 },
    attacksPerAction: 2,
    attacks: [
      { with: 'longsword', hit: 7, dmg: '1d8 + 4', t: 'slash' }, // в одной руке: щит занят
      { with: 'light-crossbow', hit: 5, dmg: '1d8 + 2', t: 'pierce' },
    ],
    res_max: { 'superiority-dice': 4, 'second-wind': 1, 'action-surge': 1, 'relentless-endurance': 1 },
    superiority: { die: 8, dc: 15 }, // Сл 8 + 3 + Сил 4
    secondWind: '1d10 + 5',
    tools: ['smiths-tools', 'dice-set', 'vehicles-land'],
    plan: [['soldier-gaming:1'], ['fighter-skills:2', 'fighter-style:1'], [], ['maneuvers:3', 'student-of-war:1'], ['asi:1'], []],
  },

  D: {
    name: 'Ольха: лесной эльф, друид Круга Луны 5',
    scores: { str: 10, dex: 16, con: 14, int: 12, wis: 18, cha: 9 }, // бросок + эльф (Лов +2) + лесной (Мдр +1) + Мдр +2 на 4 уровне
    mods: { str: 0, dex: 3, con: 2, int: 1, wis: 4, cha: -1 },
    pb: 3,
    hpMax: 38, // 8 + 2; 4 × (5 + 2)
    ac: 16, // кожаный 11 + Лов 3 + щит 2
    init: 3,
    speed: { walk: 35 },
    senses: { darkvision: 60 },
    langs: ['common', 'elvish', 'druidic', 'sylvan'],
    saves: { str: 0, dex: 3, con: 2, int: 4, wis: 7, cha: -1 },
    skills: {
      athletics: 0, acrobatics: 3, sleight: 3, stealth: 3, arcana: 1, history: 1, investigation: 1, nature: 4, religion: 4,
      animals: 7, insight: 4, medicine: 7, perception: 7, survival: 4, deception: -1, intimidation: -1, performance: -1, persuasion: -1,
    }, // Природа, Уход за животными (класс), Медицина, Религия (отшельник), Восприятие (эльф)
    passive: { perception: 17 },
    spell: { ab: 'wis', dc: 15, atk: 7, slots: [4, 3, 2], cantrips: 3, prep: 9 }, // готовит Мдр 4 + уровень 5
    res_max: { 'wild-shape': 2 },
    wild: { cr: 1, swim: true, fly: false, hours: 2 }, // Круг Луны: ПО 1 со 2 уровня; плавание с 4 уровня друида
    attacks: [
      { with: 'scimitar', hit: 6, dmg: '1d6 + 3', t: 'slash' },
      { with: 'produce-flame', hit: 7, dmg: '2d8', t: 'fire' }, // 5 уровень персонажа: 2 ступень
      { with: 'moonbeam', dc: 15, dmg: '2d10', t: 'rad' },
    ],
    form: {
      // сейчас в облике бурого медведя: тело зверя, ум свой (Инт, Мдр, Хар и владения героя)
      id: 'brown-bear', ac: 11, hpMax: 34, hpCur: 30, speed: { walk: 40, climb: 30 },
      scores: { str: 19, dex: 10, con: 16, int: 12, wis: 18, cha: 9 },
      perception: 7, // своё Восприятие +7 лучше медвежьего +3
      attacks: [{ with: 'brown-bear-bite', hit: 6, dmg: '1d8 + 4', t: 'pierce' }, { with: 'brown-bear-claws', hit: 6, dmg: '2d6 + 4', t: 'slash' }],
    },
    plan: [['hermit-lang:1'], ['druid-skills:2', 'druid-cantrips:2'], [], [], ['druid-cantrips:1', 'asi:1'], []],
  },
};
