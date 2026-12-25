// Шаг 8 последней сверки правил 2014: 26 героев, по два на каждый класс, все числа посчитаны РУКАМИ по книгам до запуска.
// Порядок чисел: Сил, Лов, Тел, Инт, Мдр, Хар. Навыки — в порядке словаря: Атлетика, Акробатика, Ловкость рук, Скрытность,
// Магия, История, Анализ, Природа, Религия, Животные, Проницательность, Медицина, Восприятие, Выживание, Обман, Запугивание,
// Выступление, Убеждение. БМ — бонус мастерства. Счёт записан рядом с героем; расхождение с приложением разбирается по книге,
// а не подгоняется.
import { build } from './heroes-26-kit.js';

/** @type {Record<string, {n: string, make: () => any, want: any}>} */
export const HEROES = {
  // 1. Полуорк, варвар 20 (Тотемный воин, медведь). Амулет здоровья при Телосложении выше 19 ничего не меняет.
  bearbarian: {
    n: 'Варвар 20, тотем медведя',
    make: () => build({
      n: 'Варвар 20', race: 'half-orc', bg: 'outlander', base: [15, 14, 15, 8, 12, 10], lv: [['barbarian', 20]], subs: { barbarian: 'totem-warrior' },
      at: {
        1: { 'barbarian-skills': ['perception', 'nature'] }, 3: { 'totem-spirit-pick': 'totem-spirit-bear' }, 4: { asi: { feat: 'great-weapon-master' } }, 6: { 'aspect-pick': 'aspect-bear' },
        8: { asi: { ab: { str: 1, con: 1 } } }, 12: { asi: { ab: { str: 2 } } }, 14: { 'attunement-pick': 'attunement-wolf' }, 16: { asi: { ab: { con: 2 } } }, 19: { asi: { feat: 'tough' } },
      },
      items: [['greatsword', 'both'], ['ring-of-protection', 'ring1', 'att'], ['bracers-of-defense', 'wrists', 'att'], ['amulet-of-health', 'neck', 'att']],
    }),
    want: {
      // Сил 15+2+1+2=20, +4 «Первобытный чемпион»=24; Тел 15+1+1+2=19, +4=23 (амулет 19 меньше)
      scores: [24, 14, 23, 8, 12, 10], pb: 6,
      hp: 305, // 12+6; 19×(7+6)=247; Крепкий 40
      ac: 21, // 10+2+6 без доспеха, кольцо 1, наручи 2
      init: 2, speed: 40, // +10 «Быстрое передвижение»
      saves: [14, 3, 13, 0, 2, 1], // БМ к Сил и Тел, кольцо ко всем
      skills: [13, 2, 2, 2, -1, -1, -1, 5, -1, 1, 1, 1, 7, 7, 0, 6, 0, 0],
      passive: { perception: 17, investigation: 9, insight: 11 },
      atk: { w0: [13, '2d6+7'] }, per: 2, crit: 20, hd: { 12: 20 },
    },
  },

  // 2. Голиаф, варвар 5 (Берсерк) / плут 5 (Дуэлянт): рапира Силой, Ярость, Безрассудство и Скрытая атака вместе.
  ragerogue: {
    n: 'Варвар 5 / плут 5',
    make: () => build({
      n: 'Варвар-плут', race: 'goliath', bg: 'criminal', base: [16, 14, 14, 10, 12, 13], lv: [['barbarian', 5], ['rogue', 5]], subs: { barbarian: 'berserker', rogue: 'swashbuckler' },
      at: {
        1: { 'barbarian-skills': ['survival', 'intimidation'] }, 4: { asi: { ab: { str: 2 } } },
        6: { 'rogue-skills': ['acrobatics'], 'rogue-expertise-pick': ['rogue-expertise-athletics', 'rogue-expertise-stealth'] }, 9: { asi: { ab: { con: 1, cha: 1 } } },
      },
      items: [['plus-1-weapon', 'main', null, 'rapier'], ['shield', 'shield']],
    }),
    want: {
      scores: [20, 14, 16, 10, 12, 14], pb: 4,
      hp: 95, // 12+3; 4×(7+3)=40; 5×(5+3)=40
      ac: 17, // 10+2+3 и щит: Защита без доспехов варвара щит разрешает
      init: 4, // Лов 2 + Хар 2 «Удалая дерзость»
      speed: 40, saves: [9, 2, 7, 0, 1, 2],
      skills: [13, 6, 2, 10, 0, 0, 0, 0, 0, 1, 1, 1, 1, 5, 6, 6, 2, 2],
      atk: { w0: [10, '1d8+6'] }, // Сил 5 + БМ 4 + 1
      per: 2, crit: 20, hd: { 12: 5, 8: 5 }, res: { rage: 3 },
    },
  },

  // 3. Полуэльф, бард 20 (Коллегия знаний): камень мастерства поднимает БМ до 7, камень удачи идёт и в инициативу.
  lorebard: {
    n: 'Бард 20, Коллегия знаний',
    make: () => build({
      n: 'Бард 20', race: 'half-elf', bg: 'sage', base: [8, 14, 13, 12, 10, 15], lv: [['bard', 20]], subs: { bard: 'lore' },
      born: { 'half-elf-asi': { dex: 1, con: 1 }, 'half-elf-heritage': 'skill-versatility', 'half-elf-skills': ['perception', 'insight'] },
      at: {
        1: { 'bard-skills': ['performance', 'persuasion', 'deception'] }, 3: { 'bard-expertise-pick': ['bard-expertise-persuasion', 'bard-expertise-perception'], 'lore-skills': ['stealth', 'investigation', 'acrobatics'] },
        4: { asi: { ab: { cha: 2 } } }, 8: { asi: { feat: 'resilient', ab: { con: 1 } } }, 10: { 'bard-expertise-pick': ['bard-expertise-stealth', 'bard-expertise-deception'] },
        12: { asi: { ab: { cha: 1, dex: 1 } } }, 16: { asi: { ab: { con: 1, int: 1 } } }, 19: { asi: { feat: 'lucky' } },
      },
      items: [['rapier', 'main'], ['studded-leather-armor', 'armor'], ['cloak-of-protection', 'cloak', 'att'], ['stone-of-good-luck', 'worn', 'att'], ['ioun-stone-mastery', 'worn', 'att']],
    }),
    want: {
      scores: [8, 16, 16, 13, 10, 20], pb: 7, // 6 + камень мастерства
      hp: 163, // 8+3; 19×(5+3)
      ac: 16, // 12+3+1 плащ
      init: 7, // Лов 3 + половина БМ 7 вниз = 3 + камень удачи 1
      speed: 30,
      saves: [1, 12, 12, 3, 2, 14], // Лов, Хар и Тел (Устойчивый) с БМ 7; плащ 1 и камень 1 ко всем
      checks: [3, 7, 7, 5, 4, 9], // мод + 3 «Мастер на все руки» + 1
      skills: [3, 11, 7, 18, 9, 9, 9, 5, 5, 4, 8, 4, 15, 4, 20, 9, 13, 20],
      passive: { perception: 25, investigation: 19, insight: 18 },
      cast: { bard: { dc: 20, atk: 12, known: 16, cantrips: 4 } }, slots: [4, 3, 3, 3, 3, 2, 2, 1, 1], // известных 22, из них 6 — «Магические тайны» отдельным выбором
      atk: { w0: [10, '1d8+3'] }, per: 1, res: { 'bardic-inspiration': 5 },
    },
  },

  // 4. Человек, воин 7 (Чемпион) / бард 6 (Коллегия мечей): Выдающийся атлет (вверх) и Мастер на все руки (вниз) не складываются,
  // Дополнительная атака одна, «Дуэлянт» молчит при двух клинках.
  swordbard: {
    n: 'Воин 7 / бард 6',
    make: () => build({
      n: 'Воин-бард', race: 'human-variant', bg: 'entertainer', base: [10, 15, 14, 8, 12, 14], lv: [['fighter', 7], ['bard', 6]], subs: { fighter: 'champion', bard: 'swords' },
      born: { 'variant-human-asi': { dex: 1, cha: 1 }, 'variant-human-feat': 'alert', 'variant-human-skill': ['perception'] },
      at: {
        1: { 'fighter-skills': ['athletics', 'insight'], 'fighter-style': 'dueling' }, 4: { asi: { ab: { dex: 2 } } }, 6: { asi: { ab: { dex: 2 } } },
        8: { 'bard-skills': ['persuasion'] }, 10: { 'bard-expertise-pick': ['bard-expertise-perception', 'bard-expertise-persuasion'], 'swords-style': 'two-weapon-fighting' }, 11: { asi: { ab: { cha: 1, con: 1 } } },
      },
      items: [['scimitar', 'main'], ['scimitar', 'off'], ['studded-leather-armor', 'armor']],
    }),
    want: {
      scores: [10, 20, 15, 8, 12, 16], pb: 5,
      hp: 102, // 10+2; 6×(6+2)=48; 6×(5+2)=42
      ac: 17,
      init: 13, // Лов 5 + половина БМ вверх 3 + Бдительный 5
      speed: 30, saves: [5, 5, 7, -1, 1, 3],
      checks: [3, 8, 5, 1, 3, 5], // Сил, Лов, Тел +3; остальные +2
      skills: [5, 10, 8, 8, 1, 1, 1, 1, 1, 3, 6, 3, 11, 3, 5, 5, 8, 13],
      passive: { perception: 21, investigation: 11, insight: 16 },
      cast: { bard: { dc: 16, atk: 8, known: 9, cantrips: 3 } }, slots: [4, 3, 3],
      atk: { w0: [10, '1d6+5'], w1: [10, '1d6+5'] }, // вторая рука с модификатором (стиль)
      per: 2, crit: 19, hd: { 10: 7, 8: 6 }, res: { 'bardic-inspiration': 3, 'action-surge': 1, 'second-wind': 1 },
    },
  },

  // 5. Холмовой дварф, жрец 17 (Домен жизни): латы, щит +1, Мастер тяжёлых доспехов.
  lifecleric: {
    n: 'Жрец 17, Домен жизни',
    make: () => build({
      n: 'Жрец 17', race: 'dwarf', sub: 'hill', bg: 'hermit', base: [14, 8, 14, 10, 16, 12], lv: [['cleric', 17]], subs: { cleric: 'life-domain' },
      at: {
        1: { 'cleric-skills': ['insight', 'persuasion'] }, 4: { asi: { ab: { wis: 1, con: 1 } } }, 8: { asi: { ab: { wis: 2 } }, 'life-strike-pick': 'life-divine-strike' },
        12: { asi: { feat: 'war-caster' } }, 16: { asi: { feat: 'heavy-armor-master', ab: { str: 1 } } },
      },
      items: [['warhammer', 'main'], ['plate-armor', 'armor'], ['plus-1-shield', 'shield', null, 'shield']],
    }),
    want: {
      scores: [15, 8, 17, 10, 20, 12], pb: 6,
      hp: 156, // 8+3; 16×(5+3)=128; холмовой дварф 17
      ac: 21, init: -1, speed: 25, saves: [2, -1, 3, 0, 11, 7],
      skills: [2, -1, -1, -1, 0, 0, 0, 0, 6, 5, 11, 11, 5, 5, 1, 1, 1, 7],
      cast: { cleric: { dc: 19, atk: 11, prep: 22, cantrips: 5 } }, slots: [4, 3, 3, 3, 2, 1, 1, 1, 1],
      atk: { w0: [8, '1d8+2'] }, per: 1, res: { 'channel-divinity': 2 },
    },
  },

  // 6. Синий драконорождённый, чародей 6 (драконья кровь) / жрец 2 (Домен бури): кольчуга от домена, ячейки по сумме уровней.
  stormsorc: {
    n: 'Чародей 6 / жрец 2',
    make: () => build({
      n: 'Чародей-жрец', race: 'dragonborn', bg: 'sailor', base: [13, 12, 14, 10, 14, 16], lv: [['sorcerer', 6], ['cleric', 2]], subs: { sorcerer: 'draconic-bloodline', cleric: 'tempest-domain' },
      born: { 'dragon-ancestry': 'blue' },
      at: {
        1: { 'sorcerer-skills': ['arcana', 'persuasion'], 'draconic-ancestor': 'blue', 'sorcerer-cantrips': ['fire-bolt', 'shocking-grasp', 'light', 'mage-hand'] },
        3: { metamagic: ['quickened', 'empowered'] }, 4: { asi: { ab: { cha: 1, con: 1 } } }, 5: { 'sorcerer-spells': ['lightning-bolt'] },
      },
      items: [['mace', 'main'], ['chain-mail', 'armor'], ['shield', 'shield']],
    }),
    want: {
      scores: [15, 12, 15, 10, 14, 18], pb: 3,
      hp: 58, // 6+2; 5×(4+2)=30; драконья устойчивость 6 (только уровни чародея); 2×(5+2)=14
      ac: 18, init: 1, speed: 30, saves: [2, 1, 5, 0, 2, 7],
      skills: [5, 1, 1, 1, 3, 0, 0, 0, 0, 2, 2, 2, 5, 2, 4, 4, 4, 7],
      cast: { sorcerer: { dc: 15, atk: 7, known: 7, cantrips: 5 }, cleric: { dc: 13, atk: 5, prep: 4, cantrips: 3 } },
      slots: [4, 3, 3, 2], // 8 уровень заклинателя
      atk: { w0: [2, '1d6+2'], 'shocking-grasp': [7, '2d8+4'], 'fire-bolt': [7, '2d10'] }, // булавой не владеет: домен даёт воинское оружие, а булава простое; Родство со стихией только к молнии
      res: { 'sorcery-points': 6, 'channel-divinity': 1, 'breath-weapon': 1 }, hd: { 6: 6, 8: 2 },
      defense: { res: ['elec'] },
    },
  },

  // 7. Человек, варвар 3 (медведь) / друид 6 (Круг Луны): Защита без доспехов в облике медведя, Ярость поверх облика.
  rageMoon: {
    n: 'Варвар 3 / друид 6',
    make: () => build({
      n: 'Варвар-друид', race: 'human', bg: 'outlander', base: [13, 13, 14, 9, 15, 9], lv: [['barbarian', 3], ['druid', 6]], subs: { barbarian: 'totem-warrior', druid: 'circle-of-the-moon' },
      at: { 1: { 'barbarian-skills': ['perception', 'nature'] }, 3: { 'totem-spirit-pick': 'totem-spirit-bear' }, 7: { asi: { ab: { wis: 2 } } } },
      items: [['club', 'main'], ['shield', 'shield']],
    }),
    want: {
      scores: [14, 14, 15, 10, 18, 10], pb: 4,
      hp: 74, // 12+2; 2×(7+2)=18; 6×(5+2)=42
      ac: 16, init: 2, speed: 30, saves: [6, 2, 6, 0, 4, 0],
      skills: [6, 2, 2, 2, 0, 0, 0, 4, 0, 4, 4, 4, 8, 8, 0, 0, 0, 0],
      cast: { druid: { dc: 16, atk: 8, prep: 10, cantrips: 3 } }, slots: [4, 3, 3],
      atk: { w0: [6, '1d4+2'] }, per: 1, res: { rage: 3, 'wild-shape': 2 }, hd: { 12: 3, 8: 6 },
    },
  },

  // 8. Тортл, жрец 1 (Домен жизни) / друид 10 (Круг звёзд): Ученик жизни у заклинаний друида, Чаша, природный панцирь со щитом.
  starhealer: {
    n: 'Жрец 1 / друид 10',
    make: () => build({
      n: 'Жрец-друид', race: 'tortle', bg: 'sage', base: [10, 12, 14, 12, 15, 8], lv: [['cleric', 1], ['druid', 10]], subs: { cleric: 'life-domain', druid: 'circle-of-stars' },
      at: { 1: { 'cleric-skills': ['insight', 'religion'] }, 5: { asi: { ab: { wis: 2 } } }, 9: { asi: { feat: 'resilient', ab: { con: 1 } } } },
      items: [['shield', 'shield']], prep: { druid: ['cure-wounds', 'goodberry', 'barkskin', 'healing-word'], cleric: ['healing-word'] },
    }),
    want: {
      scores: [12, 12, 15, 12, 18, 8], pb: 4,
      hp: 80, // 8+2; 10×(5+2)
      ac: 19, init: 1, speed: 30, saves: [1, 1, 6, 1, 8, 3],
      skills: [1, 1, 1, 1, 5, 5, 1, 1, 5, 4, 8, 4, 4, 8, -1, -1, -1, -1],
      cast: { cleric: { dc: 16, atk: 8, prep: 5, cantrips: 3 }, druid: { dc: 16, atk: 8, prep: 14, cantrips: 4 } },
      slots: [4, 3, 3, 3, 2, 1], hd: { 8: 11 }, res: { 'wild-shape': 2 },
    },
  },

  // 9. Человек, воин 20 (Чемпион): пламенеющий меч, два стиля, Выдающийся атлет в инициативе.
  champion: {
    n: 'Воин 20, Чемпион',
    make: () => build({
      n: 'Воин 20', race: 'human', bg: 'folk-hero', base: [15, 13, 15, 10, 12, 8], lv: [['fighter', 20]], subs: { fighter: 'champion' },
      at: {
        1: { 'fighter-skills': ['athletics', 'perception'], 'fighter-style': 'great-weapon-fighting' }, 4: { asi: { ab: { str: 2 } } }, 6: { asi: { ab: { str: 2 } } }, 8: { asi: { feat: 'great-weapon-master' } },
        10: { 'champion-style': 'defense' }, 12: { asi: { ab: { con: 2 } } }, 14: { asi: { ab: { con: 2 } } }, 16: { asi: { feat: 'resilient', ab: { wis: 1 } } }, 19: { asi: { feat: 'tough' } },
      },
      items: [['flame-tongue', 'both', 'att', 'greatsword'], ['plus-1-armor', 'armor', null, 'plate-armor'], ['ring-of-protection', 'ring1', 'att']],
    }),
    want: {
      scores: [20, 14, 20, 11, 14, 9], pb: 6,
      hp: 264, // 10+5; 19×(6+5)=209; Крепкий 40
      ac: 21, // латы +1 19, Оборона 1, кольцо 1
      init: 5, // 2 + половина БМ 3
      speed: 30, saves: [12, 3, 12, 1, 9, 0],
      skills: [11, 5, 5, 5, 0, 0, 0, 0, 0, 8, 2, 2, 8, 8, -1, -1, -1, -1],
      atk: { w0: [11, '2d6+5'] }, per: 4, crit: 18, res: { 'action-surge': 2, 'second-wind': 1, indomitable: 3 },
    },
  },

  // 10. Лесной гном, воин 7 (Мистический рыцарь) / волшебник 3 (Ограждение): ячейки 2 + 3 = 5 уровень, магический заслон.
  wardknight: {
    n: 'Воин 7 / волшебник 3',
    make: () => build({
      n: 'Рыцарь-волшебник', race: 'gnome', sub: 'forest', bg: 'sage', base: [10, 16, 14, 15, 10, 8], lv: [['fighter', 7], ['wizard', 3]], subs: { fighter: 'eldritch-knight', wizard: 'school-of-abjuration' },
      at: {
        1: { 'fighter-skills': ['acrobatics', 'perception'], 'fighter-style': 'dueling' }, 4: { asi: { ab: { dex: 1, int: 1 } } }, 6: { asi: { feat: 'war-caster' } },
        8: { 'wizard-spellbook': ['shield', 'mage-armor', 'magic-missile', 'absorb-elements', 'sleep', 'identify'] },
      },
      items: [['plus-2-weapon', 'main', null, 'rapier'], ['studded-leather-armor', 'armor'], ['shield', 'shield']], prep: { wizard: ['shield', 'mage-armor', 'absorb-elements'] },
    }),
    want: {
      scores: [10, 18, 14, 18, 10, 8], pb: 4,
      hp: 78, // 10+2; 6×(6+2)=48; 3×(4+2)=18
      ac: 18, init: 4, speed: 25, saves: [4, 4, 6, 4, 0, -1],
      skills: [0, 8, 4, 4, 8, 8, 4, 4, 4, 0, 0, 0, 4, 0, -1, -1, -1, -1],
      cast: { wizard: { dc: 16, atk: 8, prep: 7, cantrips: 3 }, fighter: { dc: 16, atk: 8, known: 5, cantrips: 2 } }, slots: [4, 3, 2],
      atk: { w0: [10, '1d8+8'] }, // Лов 4 + БМ 4 + 2; урон 4 + 2 + Дуэлянт 2
      per: 2, hd: { 10: 7, 6: 3 },
    },
  },

  // 11. Лесной эльф, монах 20 (Открытая ладонь): наручи, кольцо и плащ защиты вместе, все спасброски.
  openhand: {
    n: 'Монах 20, Открытая ладонь',
    make: () => build({
      n: 'Монах 20', race: 'elf', sub: 'wood', bg: 'hermit', base: [10, 15, 14, 8, 15, 10], lv: [['monk', 20]], subs: { monk: 'way-of-the-open-hand' },
      at: {
        1: { 'monk-skills': ['acrobatics', 'stealth'] }, 4: { asi: { ab: { dex: 1, wis: 1 } } }, 8: { asi: { ab: { dex: 2 } } }, 12: { asi: { ab: { wis: 1, con: 1 } } }, 16: { asi: { ab: { wis: 2 } } }, 19: { asi: { feat: 'mobile' } },
      },
      items: [['quarterstaff', 'main'], ['bracers-of-defense', 'wrists', 'att'], ['ring-of-protection', 'ring1', 'att'], ['cloak-of-protection', 'cloak', 'att'], ['shield']],
    }),
    want: {
      scores: [10, 20, 15, 8, 20, 10], pb: 6,
      hp: 143, // 8+2; 19×(5+2)
      ac: 24, // 10+5+5; наручи 2, кольцо 1, плащ 1
      init: 5, speed: 75, // 35 + 30 монах + 10 Подвижный
      saves: [8, 13, 10, 7, 13, 8], // «Алмазная душа» ко всем
      skills: [0, 11, 5, 11, -1, -1, -1, -1, 5, 5, 5, 11, 11, 5, 0, 0, 0, 0],
      passive: { perception: 21, investigation: 9, insight: 15 },
      atk: { w0: [11, '1d10+5'], unarmed: [11, '1d10+5'] }, per: 2, res: { ki: 20 },
    },
  },

  // 12. Кованый, монах 7 (Кэнсэй) / следопыт 3 (Сумрачный охотник): лук Кэнсэя со стилем «Стрельба», Мудрость в инициативе.
  kenseiGloom: {
    n: 'Монах 7 / следопыт 3',
    make: () => build({
      n: 'Монах-следопыт', race: 'warforged', bg: 'urchin', base: [10, 16, 12, 10, 15, 8], lv: [['monk', 7], ['ranger', 3]], subs: { monk: 'way-of-the-kensei', ranger: 'gloom-stalker' },
      born: { 'warforged-asi': { dex: 1 }, 'specialized-design-skill': ['perception'] },
      at: {
        1: { 'monk-skills': ['acrobatics', 'insight'] }, 3: { 'kensei-ranged': 'kensei-r-longbow' }, 4: { asi: { ab: { dex: 1, wis: 1 } } },
        8: { 'ranger-skills': ['survival'], 'ranger-favored-enemy-pick': 'favored-enemy', 'ranger-explorer-pick': 'natural-explorer' }, 9: { 'ranger-style': 'archery', 'ranger-spells': ['hunters-mark', 'cure-wounds'] },
      },
      items: [['longbow', 'both']],
    }),
    want: {
      scores: [10, 18, 14, 10, 16, 8], pb: 4,
      hp: 76, // 8+2; 6×(5+2)=42; 3×(6+2)=24
      ac: 18, // 10+4+3 и кованый 1
      init: 7, // Лов 4 + Мдр 3
      speed: 45, saves: [4, 8, 2, 0, 3, -1],
      skills: [0, 8, 8, 8, 0, 0, 0, 0, 0, 3, 7, 3, 7, 7, -1, -1, -1, -1],
      cast: { ranger: { dc: 15, atk: 7, known: 3 } }, slots: [3],
      atk: { w0: [10, '1d8+4'], unarmed: [8, '1d6+4'] }, per: 2, res: { ki: 7 }, hd: { 8: 7, 10: 3 },
    },
  },

  // 13. Аасимар-защитник, паладин 18 (Клятва преданности): глефа с Мастером древкового, аура ко всем спасброскам.
  devotion: {
    n: 'Паладин 18, Клятва преданности',
    make: () => build({
      n: 'Паладин 18', race: 'aasimar', sub: 'protector', bg: 'knight', base: [16, 10, 14, 8, 10, 14], lv: [['paladin', 18]], subs: { paladin: 'oath-of-devotion' },
      at: {
        1: { 'paladin-skills': ['athletics', 'intimidation'] }, 2: { 'paladin-style': 'defense' }, 4: { asi: { feat: 'polearm-master' } }, 8: { asi: { ab: { str: 2 } } }, 12: { asi: { ab: { cha: 2 } } }, 16: { asi: { ab: { str: 2 } } },
      },
      items: [['glaive', 'both'], ['plate-armor', 'armor']],
    }),
    want: {
      scores: [20, 10, 14, 8, 11, 18], pb: 6,
      hp: 148, // 10+2; 17×(6+2)
      ac: 19, init: 0, speed: 30, saves: [9, 4, 6, 3, 10, 14],
      skills: [11, 0, 0, 0, -1, 5, -1, -1, -1, 0, 0, 0, 0, 0, 4, 10, 4, 10],
      cast: { paladin: { dc: 18, atk: 10, prep: 13 } }, slots: [4, 3, 3, 3, 1],
      atk: { w0: [11, '1d10+5'] }, per: 2, crit: 20, res: { 'lay-on-hands': 90, 'channel-divinity': 1 },
      defense: { res: ['necro', 'rad'] },
    },
  },

  // 14. Полуэльф, паладин 6 (Клятва покорения) / колдун 5 (Ведьмовской клинок): меч договора Харизмой, две кары в один удар.
  hexadin: {
    n: 'Паладин 6 / колдун 5',
    make: () => build({
      n: 'Паладин-колдун', race: 'half-elf', bg: 'criminal', base: [14, 10, 13, 8, 10, 16], lv: [['paladin', 6], ['warlock', 5]], subs: { paladin: 'oath-of-conquest', warlock: 'hexblade' },
      born: { 'half-elf-asi': { str: 1, con: 1 }, 'half-elf-heritage': 'skill-versatility', 'half-elf-skills': ['perception', 'insight'] },
      at: {
        1: { 'paladin-skills': ['athletics', 'persuasion'] }, 2: { 'paladin-style': 'great-weapon-fighting' }, 4: { asi: { ab: { cha: 2 } } }, 7: { 'warlock-cantrips': ['eldritch-blast', 'mage-hand'] },
        8: { invocations: ['agonizing-blast', 'devils-sight'] }, 9: { 'pact-boon': 'pact-of-the-blade' }, 10: { asi: { feat: 'great-weapon-master' } }, 11: { invocations: ['eldritch-smite'] },
      },
      items: [['plus-1-weapon', 'both', null, 'greatsword'], ['plate-armor', 'armor']],
    }),
    want: {
      scores: [15, 10, 14, 8, 10, 20], pb: 4,
      hp: 87, // 10+2; 5×(6+2)=40; 5×(5+2)=35
      ac: 18, init: 0, speed: 30, saves: [7, 5, 7, 4, 9, 14],
      skills: [6, 0, 0, 4, -1, -1, -1, -1, -1, 0, 4, 0, 4, 0, 9, 5, 5, 9],
      cast: { paladin: { dc: 17, atk: 9, prep: 8 }, warlock: { dc: 17, atk: 9, known: 6, cantrips: 3 } }, slots: [4, 2],
      atk: { 'eldritch-blast': [9, '1d10+5'] }, per: 2, res: { 'lay-on-hands': 30, 'pact-slots': 2 }, hd: { 10: 6, 8: 5 },
    },
  },

  // 15. Зайцегон, следопыт 20 (Охотник): ручной арбалет +1, Меткий стрелок и Мастер арбалета, БМ в инициативе.
  hunter: {
    n: 'Следопыт 20, Охотник',
    make: () => build({
      n: 'Следопыт 20', race: 'harengon', bg: 'urchin', base: [10, 15, 14, 10, 14, 8], lv: [['ranger', 20]], subs: { ranger: 'hunter' },
      born: { 'harengon-asi': { dex: 2, wis: 1 }, 'harengon-size': 'small' },
      at: {
        1: { 'ranger-skills': ['survival', 'nature', 'insight'], 'ranger-favored-enemy-pick': 'favored-enemy', 'ranger-explorer-pick': 'natural-explorer' }, 2: { 'ranger-style': 'archery', 'ranger-spells': ['hunters-mark', 'cure-wounds'] },
        3: { 'hunters-prey-pick': 'colossus-slayer' }, 4: { asi: { feat: 'sharpshooter' } }, 8: { asi: { ab: { dex: 2 } } }, 12: { asi: { ab: { dex: 1, wis: 1 } } }, 16: { asi: { feat: 'crossbow-expert' } }, 19: { asi: { ab: { wis: 2 } } },
      },
      items: [['plus-1-weapon', 'main', null, 'hand-crossbow'], ['plus-2-armor', 'armor', null, 'studded-leather-armor']],
    }),
    want: {
      scores: [10, 20, 14, 10, 18, 8], pb: 6,
      hp: 164, // 10+2; 19×(6+2)
      ac: 19, init: 11, speed: 30, saves: [6, 11, 2, 0, 4, -1],
      skills: [0, 5, 11, 11, 0, 0, 0, 6, 0, 4, 10, 4, 10, 10, -1, -1, -1, -1],
      cast: { ranger: { dc: 18, atk: 10, known: 11 } }, slots: [4, 3, 3, 3, 2],
      atk: { w0: [14, '1d6+6'] }, // Лов 5 + БМ 6 + Стрельба 2 + 1
      per: 2,
    },
  },

  // 16. Багбир, следопыт 5 (Странник горизонта) / плут 3 (Убийца): две рапиры, засада с критом.
  ambusher: {
    n: 'Следопыт 5 / плут 3',
    make: () => build({
      n: 'Следопыт-плут', race: 'bugbear', bg: 'acolyte', base: [13, 16, 12, 10, 14, 8], lv: [['ranger', 5], ['rogue', 3]], subs: { ranger: 'horizon-walker', rogue: 'assassin' },
      at: {
        1: { 'ranger-skills': ['perception', 'survival', 'nature'], 'ranger-favored-enemy-pick': 'favored-enemy', 'ranger-explorer-pick': 'natural-explorer' }, 2: { 'ranger-style': 'two-weapon-fighting' }, 4: { asi: { feat: 'dual-wielder' } },
        6: { 'rogue-skills': ['investigation'], 'rogue-expertise-pick': ['rogue-expertise-stealth', 'rogue-expertise-perception'] },
      },
      items: [['rapier', 'main'], ['rapier', 'off'], ['studded-leather-armor', 'armor']],
    }),
    want: {
      scores: [15, 17, 12, 10, 14, 8], pb: 3,
      hp: 57, // 10+1; 4×(6+1)=28; 3×(5+1)=18
      ac: 16, // 12+3 и Использование двух оружий 1
      init: 3, speed: 30, saves: [5, 6, 1, 0, 2, -1],
      skills: [2, 3, 3, 9, 0, 0, 3, 3, 3, 2, 5, 2, 8, 5, -1, -1, -1, -1],
      cast: { ranger: { dc: 13, atk: 5, known: 4 } }, slots: [4, 2],
      atk: { w0: [6, '1d8+3'], w1: [6, '1d8+3'] }, per: 2, hd: { 10: 5, 8: 3 },
    },
  },

  // 17. Высший эльф, плут 20 (Мистический ловкач): Эльфийская точность, кожа +1, плащ защиты.
  trickster: {
    n: 'Плут 20, Мистический ловкач',
    make: () => build({
      n: 'Плут 20', race: 'elf', sub: 'high', bg: 'sage', base: [8, 15, 14, 14, 12, 10], lv: [['rogue', 20]], subs: { rogue: 'arcane-trickster' },
      at: {
        1: { 'rogue-skills': ['stealth', 'acrobatics', 'investigation', 'insight'], 'rogue-expertise-pick': ['rogue-expertise-stealth', 'rogue-expertise-perception'] },
        3: { 'at-cantrips': ['booming-blade', 'fire-bolt'] }, 4: { asi: { feat: 'elven-accuracy', ab: { dex: 1 } } }, 6: { 'rogue-expertise-pick': ['rogue-expertise-investigation', 'rogue-expertise-arcana'] },
        8: { asi: { ab: { dex: 2 } } }, 10: { asi: { ab: { int: 1, wis: 1 } } }, 12: { asi: { ab: { int: 2 } } }, 16: { asi: { ab: { int: 2 } } }, 19: { asi: { ab: { con: 2 } } },
      },
      items: [['rapier', 'main'], ['plus-1-armor', 'armor', null, 'studded-leather-armor'], ['cloak-of-protection', 'cloak', 'att']],
    }),
    want: {
      scores: [8, 20, 16, 20, 13, 10], pb: 6,
      hp: 163, // 8+3; 19×(5+3)
      ac: 19, init: 5, speed: 30,
      saves: [0, 12, 4, 12, 8, 1], // Мудрость — «Скользкий ум»; плащ ко всем
      skills: [-1, 11, 5, 17, 17, 11, 17, 5, 5, 1, 7, 1, 13, 1, 0, 0, 0, 0],
      passive: { perception: 23, investigation: 27, insight: 17 },
      cast: { rogue: { dc: 19, atk: 11, known: 13, cantrips: 4 } }, slots: [4, 3, 3, 1],
      atk: { w0: [11, '1d8+5'] }, per: 1,
    },
  },

  // 18. Коренастый полурослик, плут 11 (Вор) / бард 2: Надёжный талант и «Мастер на все руки» не встречаются в одной проверке.
  reliable: {
    n: 'Плут 11 / бард 2',
    make: () => build({
      n: 'Плут-бард', race: 'halfling', sub: 'stout', bg: 'noble', base: [8, 15, 13, 12, 14, 14], lv: [['rogue', 11], ['bard', 2]], subs: { rogue: 'thief' },
      at: {
        1: { 'rogue-skills': ['acrobatics', 'stealth', 'sleight', 'perception'], 'rogue-expertise-pick': ['rogue-expertise-sleight', 'rogue-expertise-stealth'] }, 4: { asi: { ab: { dex: 1, cha: 1 } } },
        6: { 'rogue-expertise-pick': ['rogue-expertise-perception', 'rogue-expertise-acrobatics'] }, 8: { asi: { ab: { dex: 2 } } }, 10: { asi: { feat: 'observant', ab: { wis: 1 } } }, 12: { 'bard-skills': ['insight'] },
      },
      items: [['shortbow', 'both'], ['leather-armor', 'armor']],
    }),
    want: {
      scores: [8, 20, 14, 12, 15, 15], pb: 5,
      hp: 94, // 8+2; 10×(5+2)=70; 2×(5+2)=14
      ac: 16, init: 7, speed: 25, saves: [-1, 10, 2, 6, 2, 2],
      skills: [1, 15, 15, 15, 3, 6, 3, 3, 3, 4, 7, 4, 12, 4, 4, 4, 4, 7],
      passive: { perception: 27, investigation: 18, insight: 17 }, // Внимательный +5 к Восприятию и Анализу
      cast: { bard: { dc: 15, atk: 7, known: 5, cantrips: 2 } }, slots: [3],
      atk: { w0: [10, '1d6+5'] }, res: { 'bardic-inspiration': 2 }, hd: { 8: 13 },
    },
  },

  // 19. Юань-ти, чародей 17 (Божественная душа): мантия архимага и посох силы вместе.
  divinesoul: {
    n: 'Чародей 17, Божественная душа',
    make: () => build({
      n: 'Чародей 17', race: 'yuan-ti-pureblood', bg: 'acolyte', base: [8, 14, 14, 10, 12, 15], lv: [['sorcerer', 17]], subs: { sorcerer: 'divine-soul' },
      at: {
        1: { 'sorcerer-skills': ['arcana', 'persuasion'], 'sorcerer-cantrips': ['fire-bolt', 'light', 'mage-hand', 'message'], 'divine-affinity': 'good', 'sorcerer-spells': ['mage-armor', 'healing-word'] },
        3: { metamagic: ['quickened', 'empowered'] }, 4: { asi: { ab: { cha: 1, con: 1 } } }, 5: { 'sorcerer-spells': ['fireball'] }, 8: { asi: { ab: { cha: 2 } } }, 12: { asi: { feat: 'elemental-adept' }, 'elemental-adept-type': 'fire' }, 16: { asi: { ab: { con: 1, wis: 1 } } },
      },
      items: [['staff-of-power', 'main', 'att'], ['robe-of-the-archmagi', 'worn', 'att']],
    }),
    want: {
      scores: [8, 14, 16, 11, 13, 20], pb: 6,
      hp: 121, // 6+3; 16×(4+3)
      ac: 19, // мантия 15+2, посох 2
      init: 2, speed: 30, saves: [1, 4, 11, 2, 3, 13], // посох +2 ко всем
      skills: [-1, 2, 2, 2, 6, 0, 0, 0, 6, 1, 7, 1, 1, 1, 5, 5, 5, 11],
      cast: { sorcerer: { dc: 21, atk: 15, known: 15, cantrips: 6 } }, // мантия +2 Сл и +2 атака, посох +2 атака
      slots: [4, 3, 3, 3, 2, 1, 1, 1, 1], atk: { 'fire-bolt': [15, '4d10'], w0: [7, '1d6+1'] }, res: { 'sorcery-points': 17 },
      defense: { imm: ['poi'] },
    },
  },

  // 20. Падший аасимар, воин 2 / чародей 9 (Дикая магия): Всплеск действий и правило бонусного заклинания.
  surgesorc: {
    n: 'Воин 2 / чародей 9',
    make: () => build({
      n: 'Воин-чародей', race: 'aasimar', sub: 'fallen', bg: 'charlatan', base: [12, 14, 14, 10, 10, 15], lv: [['fighter', 1], ['sorcerer', 9], ['fighter', 1]], subs: { sorcerer: 'wild-magic' },
      at: {
        1: { 'fighter-skills': ['athletics', 'perception'], 'fighter-style': 'defense' }, 2: { 'sorcerer-cantrips': ['fire-bolt', 'light', 'mage-hand', 'message'], 'sorcerer-spells': ['shield', 'magic-missile'] },
        4: { metamagic: ['quickened', 'empowered'] }, 5: { asi: { ab: { cha: 1, con: 1 } } }, 6: { 'sorcerer-spells': ['fireball'] }, 7: { 'sorcerer-spells': ['haste'] }, 9: { asi: { ab: { cha: 2 } } },
      },
      items: [['mace', 'main'], ['chain-mail', 'armor'], ['shield', 'shield']],
    }),
    want: {
      scores: [13, 14, 15, 10, 10, 20], pb: 4,
      hp: 74, // 10+2; 9×(4+2)=54; 6+2
      ac: 19, init: 2, speed: 30, saves: [5, 2, 6, 0, 0, 5],
      skills: [5, 2, 6, 2, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 9, 5, 5, 5],
      cast: { sorcerer: { dc: 17, atk: 9, known: 10, cantrips: 5 } }, slots: [4, 3, 3, 3, 1],
      atk: { w0: [5, '1d6+1'], 'fire-bolt': [9, '3d10'] }, res: { 'sorcery-points': 9, 'action-surge': 1, 'tides-of-chaos': 1 }, hd: { 10: 2, 6: 9 },
    },
  },

  // 21. Тифлинг, колдун 20 (Исчадие): жезл хранителя договора +3, копьё с Метким заклинанием на 600 футов.
  fiendlock: {
    n: 'Колдун 20, Исчадие',
    make: () => build({
      n: 'Колдун 20', race: 'tiefling', sub: 'standard', bg: 'noble', base: [8, 14, 13, 10, 12, 15], lv: [['warlock', 20]], subs: { warlock: 'fiend' },
      at: {
        1: { 'warlock-skills': ['arcana', 'deception'], 'warlock-cantrips': ['eldritch-blast', 'mage-hand'], 'warlock-spells': ['hex', 'armor-of-agathys'] }, 2: { invocations: ['agonizing-blast', 'armor-of-shadows'] },
        4: { asi: { ab: { cha: 1, con: 1 } } }, 5: { invocations: ['eldritch-spear'] }, 8: { asi: { ab: { cha: 2 } } }, 12: { asi: { feat: 'spell-sniper' }, 'spell-sniper-class': 'spell-sniper-warlock' }, 16: { asi: { ab: { con: 2 } } }, 19: { asi: { feat: 'inspiring-leader' } },
      },
      items: [['plus-3-rod-of-the-pact-keeper', 'main', 'att'], ['studded-leather-armor', 'armor'], ['ring-of-protection', 'ring1', 'att']],
    }),
    want: {
      scores: [8, 14, 16, 11, 12, 20], pb: 6,
      hp: 163, // 8+3; 19×(5+3)
      ac: 15, init: 2, speed: 30, saves: [0, 3, 4, 1, 8, 12],
      skills: [-1, 2, 2, 2, 6, 6, 0, 0, 0, 1, 1, 1, 1, 1, 11, 5, 5, 11],
      cast: { warlock: { dc: 22, atk: 14, known: 15, cantrips: 4 } }, slots: [],
      atk: { 'eldritch-blast': [14, '1d10+5'] }, res: { 'pact-slots': 4 }, defense: { res: ['fire'] },
    },
  },

  // 22. Чейнджлинг, колдун 5 (Небожитель) / чародей 4 (Божественная душа): две отдельные магии, лучи по уровню персонажа.
  sorlock: {
    n: 'Колдун 5 / чародей 4',
    make: () => build({
      n: 'Колдун-чародей', race: 'changeling', bg: 'charlatan', base: [8, 14, 14, 10, 10, 15], lv: [['warlock', 5], ['sorcerer', 4]], subs: { warlock: 'celestial', sorcerer: 'divine-soul' },
      born: { 'changeling-asi': { con: 1 }, 'changeling-instincts': ['insight', 'persuasion'] },
      at: {
        1: { 'warlock-skills': ['arcana', 'intimidation'], 'warlock-cantrips': ['eldritch-blast', 'mage-hand'], 'warlock-spells': ['hex', 'armor-of-agathys'] }, 2: { invocations: ['agonizing-blast', 'repelling-blast'] },
        4: { asi: { ab: { cha: 1, con: 1 } } }, 6: { 'sorcerer-spells': ['shield', 'healing-word'] }, 8: { metamagic: ['quickened', 'twinned'] }, 9: { asi: { ab: { cha: 2 } } },
      },
      items: [['dagger', 'main'], ['leather-armor', 'armor']],
    }),
    want: {
      scores: [8, 14, 16, 10, 10, 20], pb: 4,
      hp: 71, // 8+3; 4×(5+3)=32; 4×(4+3)=28
      ac: 13, init: 2, speed: 30, saves: [-1, 2, 3, 0, 4, 9],
      skills: [-1, 2, 6, 2, 4, 0, 0, 0, 0, 0, 4, 0, 0, 0, 9, 9, 5, 9],
      cast: { warlock: { dc: 17, atk: 9, known: 6, cantrips: 3 }, sorcerer: { dc: 17, atk: 9, known: 5, cantrips: 5 } }, slots: [4, 3],
      atk: { w0: [6, '1d4+2'], 'eldritch-blast': [9, '1d10+5'] }, res: { 'pact-slots': 2, 'sorcery-points': 4 }, hd: { 8: 5, 6: 4 },
    },
  },

  // 23. Шадар-кай, волшебник 14 (Песнь клинка): наручи защиты, доспехи мага и песнь складываются.
  bladesinger: {
    n: 'Волшебник 14, Песнь клинка',
    make: () => build({
      n: 'Волшебник 14', race: 'elf', sub: 'shadar-kai', bg: 'hermit', base: [8, 15, 13, 16, 10, 10], lv: [['wizard', 14]], subs: { wizard: 'bladesinging' },
      at: {
        1: { 'wizard-skills': ['arcana', 'investigation'], 'wizard-cantrips': ['booming-blade', 'fire-bolt', 'light'], 'wizard-spellbook': ['mage-armor', 'shield', 'magic-missile', 'sleep', 'identify', 'find-familiar'] }, 2: { 'bladesong-weapon': 'bladesong-rapier' },
        4: { asi: { ab: { int: 2 } } }, 5: { 'wizard-spellbook': ['haste', 'fireball'] }, 8: { asi: { ab: { int: 2 } } }, 12: { asi: { ab: { dex: 1, con: 1 } } },
      },
      items: [['rapier', 'main'], ['bracers-of-defense', 'wrists', 'att']], prep: { wizard: ['mage-armor', 'shield', 'haste', 'fireball'] },
    }),
    want: {
      scores: [8, 18, 15, 20, 10, 10], pb: 5,
      hp: 86, // 6+2; 13×(4+2)
      ac: 16, // 10+4 и наручи 2
      init: 4, speed: 30, saves: [-1, 4, 2, 10, 5, 0],
      skills: [-1, 4, 4, 4, 10, 5, 10, 5, 10, 0, 0, 5, 5, 0, 0, 0, 5, 0],
      cast: { wizard: { dc: 18, atk: 10, prep: 19, cantrips: 5 } }, slots: [4, 3, 3, 3, 2, 1, 1],
      atk: { w0: [9, '1d8+4'] }, per: 2,
    },
  },

  // 24. Ведалкен, изобретатель 3 (Артиллерист) / волшебник 10 (Воплощение): уровень изобретателя вверх, 2 + 10 = 12.
  evoker: {
    n: 'Изобретатель 3 / волшебник 10',
    make: () => build({
      n: 'Изобретатель-волшебник', race: 'vedalken', bg: 'guild-artisan', base: [8, 14, 14, 15, 12, 10], lv: [['artificer', 3], ['wizard', 10]], subs: { artificer: 'artillerist', wizard: 'school-of-evocation' },
      born: { 'tireless-skill': 'history' },
      at: {
        1: { 'artificer-skills': ['arcana', 'investigation'] }, 2: { 'artificer-infusions': ['enhanced-defense', 'enhanced-weapon', 'homunculus-servant', 'mind-sharpener'] },
        4: { 'wizard-cantrips': ['fire-bolt', 'light', 'mage-hand'], 'wizard-spellbook': ['magic-missile', 'shield', 'burning-hands', 'mage-armor', 'sleep', 'identify'] }, 7: { asi: { ab: { int: 1, con: 1 } } }, 8: { 'wizard-spellbook': ['fireball', 'haste'] }, 11: { asi: { ab: { int: 2 } } },
      },
      items: [['half-plate', 'armor'], ['shield', 'shield']], prep: { wizard: ['fireball', 'magic-missile', 'shield'], artificer: ['cure-wounds'] },
    }),
    want: {
      scores: [8, 14, 15, 20, 13, 10], pb: 5,
      hp: 84, // 8+2; 2×(5+2)=14; 10×(4+2)=60
      ac: 19, init: 2, speed: 30, saves: [-1, 2, 7, 10, 1, 0],
      skills: [-1, 2, 2, 2, 10, 10, 10, 5, 5, 1, 6, 1, 1, 1, 0, 0, 0, 5],
      cast: { artificer: { dc: 18, atk: 10, prep: 6, cantrips: 2 }, wizard: { dc: 18, atk: 10, prep: 15, cantrips: 5 } }, slots: [4, 3, 3, 3, 2, 1],
      atk: { 'fire-bolt': [10, '3d10+5'] }, per: 1, hd: { 8: 3, 6: 10 }, // Мощное воплощение к заговору волшебника
    },
  },

  // 25. Скальный гном, изобретатель 20 (Бронник): шесть настроенных вещей и +6 ко всем спасброскам.
  armorer: {
    n: 'Изобретатель 20, Бронник',
    make: () => build({
      n: 'Изобретатель 20', race: 'gnome', sub: 'rock', bg: 'guild-artisan', base: [10, 14, 14, 15, 10, 8], lv: [['artificer', 20]], subs: { artificer: 'armorer' },
      at: {
        1: { 'artificer-skills': ['arcana', 'perception'] }, 2: { 'artificer-infusions': ['enhanced-defense', 'enhanced-weapon', 'homunculus-servant', 'mind-sharpener'] },
        4: { asi: { ab: { int: 1, con: 1 } } }, 8: { asi: { ab: { int: 2 } } }, 12: { asi: { ab: { con: 2 } } }, 16: { asi: { feat: 'war-caster' } }, 19: { asi: { feat: 'tough' } },
      },
      items: [['plate-armor', 'armor'], ['plus-1-shield', 'shield', null, 'shield'], ['cloak-of-protection', 'cloak', 'att'], ['ring-of-protection', 'ring1', 'att'], ['stone-of-good-luck', 'worn', 'att'], ['gauntlets-of-ogre-power', 'hands', 'att'], ['winged-boots', 'feet', 'att'], ['headband-of-intellect', 'head', 'att']],
    }),
    want: {
      scores: [19, 14, 18, 20, 10, 8], pb: 6, // рукавицы огра 19; обруч 19 меньше своих 20
      hp: 223, // 8+4; 19×(5+4)=171; Крепкий 40
      ac: 23, // латы 18, щит +1 3, плащ 1, кольцо 1
      init: 3, speed: 25, saves: [13, 11, 19, 20, 9, 8], // «Душа изобретения» +6, плащ, кольцо, камень удачи
      skills: [5, 3, 3, 3, 12, 6, 6, 6, 6, 1, 7, 1, 7, 1, 0, 0, 0, 6],
      passive: { perception: 17, investigation: 16, insight: 17 },
      cast: { artificer: { dc: 19, atk: 11, prep: 15, cantrips: 4 } }, slots: [4, 3, 3, 3, 2], per: 2, res: { 'flash-of-genius': 5 },
    },
  },

  // 26. Своё происхождение, изобретатель 5 (Боевой кузнец) / воин 5 (Мастер боевых искусств): Интеллект волшебным оружием, приёмы — Ловкостью.
  battlesmith: {
    n: 'Изобретатель 5 / воин 5',
    make: () => build({
      n: 'Изобретатель-воин', race: 'custom-lineage', bg: 'soldier', base: [10, 14, 14, 15, 12, 8], lv: [['artificer', 5], ['fighter', 5]], subs: { artificer: 'battle-smith', fighter: 'battle-master' }, tce: true,
      born: { 'custom-lineage-size': 'medium', 'custom-lineage-feat': 'sentinel', 'custom-lineage-ab': 'int', 'custom-lineage-variable': 'custom-lineage-darkvision' },
      at: {
        1: { 'artificer-skills': ['arcana', 'investigation'] }, 2: { 'artificer-infusions': ['enhanced-defense', 'enhanced-weapon', 'homunculus-servant', 'mind-sharpener'] }, 4: { asi: { ab: { int: 1, con: 1 } } },
        6: { 'fighter-style': 'dueling' }, 8: { maneuvers: ['precision-attack', 'trip-attack', 'riposte'] }, 9: { asi: { ab: { int: 2 } } },
      },
      items: [['plus-1-weapon', 'main', null, 'longsword'], ['half-plate', 'armor'], ['shield', 'shield']],
    }),
    want: {
      scores: [10, 14, 15, 20, 12, 8], pb: 4,
      hp: 78, // 8+2; 4×(5+2)=28; 5×(6+2)=40
      ac: 19, init: 2, speed: 30, saves: [0, 2, 6, 9, 1, -1],
      skills: [4, 2, 2, 2, 9, 5, 9, 5, 5, 1, 1, 1, 1, 1, -1, 3, -1, -1],
      cast: { artificer: { dc: 17, atk: 9, prep: 7, cantrips: 2 } }, slots: [4, 2],
      atk: { w0: [10, '1d8+8'] }, // Инт 5 + БМ 4 + 1; урон 5 + 1 + Дуэлянт 2
      per: 2, hd: { 8: 5, 10: 5 }, res: { 'action-surge': 1, 'second-wind': 1, 'superiority-dice': 4 },
    },
  },
};
