// @ts-check
// Люди, аберрации и они: вторая версия, «Бестиарий» 2024. Как записано и что считает сборка: make.js. Сверка с книгой: node tools/creatures-2024.js check --src <папка 5etools>.
import { act, day, either, hit, mix, multi, save, shot, trait, LEGEND_RES, MAGIC_RES, NIMBLE, PARRY, RAY, REGEN, TELE } from './make.js';

export const folk = [
  {
    alt: 'berserker', page: 37, srd: true, ac: 13, hp: '9d8 + 27', hpAvg: 67, speed: { walk: 30 }, ab: [16, 12, 17, 9, 11, 9], langs: ['common'], cr: 2,
    traits: [trait('frenzy', 'Кровавое неистовство', 'когда хитов половина или меньше, преимущество на атаки и спасброски', { mods: [{ k: 'adv.attack', if: 'hp:half' }] })],
    actions: [hit('greataxe', 'Секира', 5, [['1d12 + 3', 'slash']])],
  },
  {
    alt: 'knight', page: 184, srd: true, ac: 18, hp: '8d8 + 16', hpAvg: 52, speed: { walk: 30 }, ab: [16, 11, 14, 11, 11, 15], saves: { con: 4, wis: 2 }, cimm: ['frightened'],
    langs: ['common'], cr: 3, note: 'знает ещё один язык',
    actions: [
      ...mix(2, 'greatsword', 'crossbow'),
      hit('greatsword', 'Двуручный меч', 5, [['2d6 + 3', 'slash'], ['1d8', 'rad']]),
      shot('crossbow', 'Тяжёлый арбалет', 2, 100, [['2d10', 'pierce'], ['1d8', 'rad']], { long: 400 }),
    ],
    reactions: [PARRY(2)],
  },
  {
    alt: 'intellect-devourer', page: 179, ac: 12, hp: '8d4 + 8', hpAvg: 28, speed: { walk: 40 }, ab: [6, 14, 13, 14, 11, 10], skills: { perception: 2, stealth: 4 }, res: ['psy'],
    senses: { blindsight: 60 }, cr: 2, note: 'понимает глубинную речь, но не говорит',
    traits: [TELE(60), trait('detect-sentience', 'Чутьё на разум', 'знает, где в 300 футах каждое существо с Интеллектом 3 и выше, сквозь любые преграды')],
    actions: [
      multi(['claw', 1], ['devour-intellect', 1]),
      hit('claw', 'Коготь', 4, [['2d4 + 2', 'slash']]),
      save('devour-intellect', 'Пожрать интеллект', 'int', 12, [['2d10', 'psy']], { cond: [{ id: 'stunned', dur: '1 round' }], note: 'одно видимое существо в 5 футах: провал — ещё и ошеломлено до конца следующего хода пожирателя' }),
      save('body-thief', 'Похитить тело', 'int', 12, [], { note: 'недееспособный гуманоид или зверь Маленького или Среднего размера в 5 футах, у которого 10 хитов или меньше: провал — пожиратель съедает мозг и управляет телом изнутри, зная всё, что знала жертва; разум, телепатия и чутьё остаются его' }),
    ],
  },
  {
    alt: 'githyanki-knight', page: 135, type: 'aberration', ac: 18, hp: '18d8 + 36', hpAvg: 117, speed: { walk: 30 }, ab: [16, 14, 15, 14, 14, 15], saves: { con: 5, int: 5, wis: 5 },
    langs: ['common', 'gith'], cr: 8, init: 5,
    magic: { ab: 'int', dc: 13, mod: 2, comp: 'без компонентов', list: { 0: ['mage-hand'], 2: ['nondetection', 'tongues'], 1: ['plane-shift', 'telekinesis'] }, note: { 'mage-hand': 'рука невидимая', nondetection: 'только себя' } },
    actions: [
      ...either([['sword', 3]], [['sword', 2], ['telekinesis', 1]]),
      hit('sword', 'Серебряный меч', 6, [['2d6 + 3', 'slash'], ['4d6', 'psy']], { note: 'крит по астральному телу: вместо урона может перерезать серебряную нить' }),
    ],
    bonus: [act('misty-step', 'Туманный шаг', 'bonus', 'переносится до 30 футов на свободное место, которое видит', day(2))],
  },
  {
    alt: 'githzerai-zerth', page: 137, type: 'aberration', ac: 17, hp: '13d8 + 26', hpAvg: 84, speed: { walk: 40 }, ab: [13, 18, 15, 16, 17, 12], saves: { str: 4, dex: 7, int: 6, wis: 6 },
    skills: { arcana: 6, insight: 6, perception: 6 }, langs: ['common', 'gith'], cr: 6, init: 7,
    magic: { ab: 'wis', dc: 14, mod: 3, comp: 'без компонентов', list: { 0: ['mage-hand'], 1: ['phantasmal-killer@6', 'plane-shift', 'see-invisibility'] }, note: { 'mage-hand': 'рука невидимая' } },
    actions: [multi(['strike', 2]), hit('strike', 'Удар разумом', 7, [['2d6 + 4', 'blunt'], ['3d8', 'psy']])],
    bonus: [act('leap', 'Прыжок разумом', 'bonus', 'накладывает «Прыжок» без компонентов: раз за ход прыгает до 30 футов, тратя 10 футов движения, минуту', day(2))],
    reactions: [act('defense', 'Защита разума', 'reaction', 'накладывает «Падение пёрышком» или «Щит» (+5 к КД до начала своего следующего хода), когда для них пришла пора', { ...day(2), when: ['hit', 'fall'] })],
  },
  {
    alt: 'red-slaad', page: 285, ac: 14, hp: '11d10 + 33', hpAvg: 93, speed: { walk: 30 }, ab: [16, 12, 16, 6, 6, 7], skills: { perception: 1 }, res: ['acid', 'cold', 'fire', 'elec', 'snd'],
    senses: { darkvision: 60 }, cr: 5, note: 'говорит на языке прыгунов',
    traits: [TELE(60), MAGIC_RES],
    actions: [
      multi(['claw', 3]),
      hit('claw', 'Коготь с яйцом', 6, [['2d6 + 3', 'pierce']], { reach: 10, save: { ab: 'con', dc: 14 }, note: 'гуманоид, ещё не проклятый прыгуном, спасается Телосложением Сл 14 или, не заметив этого, носит яйцо прыгуна: через 2к4 × 10 дней из него вылезет головастик и убьёт хозяина; снятие проклятья губит яйцо' }),
      REGEN(10),
    ],
  },
  {
    alt: 'blue-slaad', page: 285, ac: 15, hp: '14d10 + 56', hpAvg: 133, speed: { walk: 30 }, ab: [20, 15, 18, 7, 7, 9], skills: { perception: 1 },
    res: ['acid', 'cold', 'fire', 'elec', 'snd'], senses: { darkvision: 60 }, cr: 7, note: 'говорит на языке прыгунов',
    traits: [TELE(60), MAGIC_RES],
    actions: [
      multi(['claw', 3]),
      hit('claw', 'Меняющий коготь', 8, [['2d6 + 5', 'slash'], ['1d6', 'poi']], { reach: 10, save: { ab: 'con', dc: 15 }, note: 'гуманоид, ещё не проклятый прыгуном, спасается Телосложением Сл 15 или проклят: не лечится, каждые сутки максимум хитов меньше на 3к6, а на 0 он сам становится прыгуном, красным или зелёным; вернёт только «Желание»' }),
      REGEN(10),
    ],
  },
  {
    alt: 'green-slaad', page: 286, ac: 16, hp: '17d10 + 51', hpAvg: 144, speed: { walk: 30 }, ab: [16, 15, 16, 11, 8, 18], skills: { arcana: 3, perception: 2 },
    res: ['acid', 'cold', 'fire', 'elec', 'snd'], senses: { blindsight: 30, darkvision: 60 }, langs: ['common'], cr: 8, init: 5, note: 'говорит на языке прыгунов',
    magic: { ab: 'cha', dc: 14, hit: 6, mod: 3, list: { 0: ['detect-magic', 'detect-thoughts', 'mage-hand'], 1: ['fireball', 'invisibility'] }, note: { invisibility: 'только себя' } },
    traits: [TELE(60), MAGIC_RES],
    actions: [
      multi(['staff', 3]),
      hit('staff', 'Посох хаоса', 7, [['1d8 + 4', 'force']], { reach: 10, far: 60, note: 'бросьте к4, до начала следующего хода прыгуна цель: 1 — очарована, 2 — испугана, 3 — отравлена, 4 — недееспособна' }),
      REGEN(10),
    ],
    bonus: [act('shape', 'Смена облика', 'bonus', 'становится Маленьким или Средним гуманоидом или снова собой; числа те же')],
  },
  {
    alt: 'gray-slaad', page: 286, ac: 18, hp: '20d8 + 60', hpAvg: 150, speed: { walk: 40 }, ab: [19, 17, 16, 13, 8, 18], skills: { arcana: 5, perception: 7 },
    res: ['acid', 'cold', 'fire', 'elec', 'snd'], senses: { blindsight: 60, darkvision: 60 }, langs: ['common'], cr: 9, init: 7, note: 'говорит на языке прыгунов',
    magic: { ab: 'cha', dc: 16, mod: 4, list: { 0: ['detect-magic', 'detect-thoughts', 'invisibility', 'mage-hand', 'major-image'], 1: ['cloudkill', 'fly', 'plane-shift', 'tongues'] }, note: { invisibility: 'только себя', 'plane-shift': 'только себя' } },
    traits: [TELE(60), MAGIC_RES],
    actions: [
      multi(['claw', 2]),
      hit('claw', 'Коготь хаоса', 8, [['1d10 + 4', 'slash'], ['2d10', 'necro']], { reach: 10, note: 'бросьте к4, до начала следующего хода прыгуна цель: 1 — очарована, 2 — испугана, 3 — отравлена, 4 — недееспособна' }),
      REGEN(10),
    ],
    bonus: [act('shape', 'Смена облика', 'bonus', 'становится Маленьким или Средним гуманоидом или снова собой; числа те же')],
  },
  {
    alt: 'death-slaad', page: 287, ac: 18, hp: '21d8 + 84', hpAvg: 178, speed: { walk: 40 }, ab: [20, 15, 19, 15, 10, 19], skills: { arcana: 6, perception: 8 },
    res: ['acid', 'cold', 'fire', 'elec', 'snd'], senses: { blindsight: 60, darkvision: 60 }, langs: ['common'], cr: 10, init: 10, note: 'говорит на языке прыгунов',
    magic: { ab: 'cha', dc: 16, mod: 4, list: { 0: ['detect-magic', 'detect-thoughts', 'invisibility', 'mage-hand', 'major-image'], 1: ['blight@8', 'cloudkill@6', 'fly', 'plane-shift', 'tongues'] }, note: { invisibility: 'только себя' } },
    traits: [TELE(60), MAGIC_RES],
    actions: [
      multi(['blade', 2]),
      hit('blade', 'Клинок хаоса', 9, [['1d12 + 5', 'slash'], ['3d6', 'necro']], { reach: 10, note: 'бросьте к4, до начала следующего хода прыгуна цель: 1 — очарована, 2 — испугана, 3 — отравлена, 4 — недееспособна' }),
      REGEN(10),
    ],
    bonus: [act('shape', 'Смена облика', 'bonus', 'становится Маленьким или Средним гуманоидом или снова собой; числа те же')],
  },
  {
    alt: 'commoner', page: 77, srd: true, ac: 10, hp: '1d8', hpAvg: 4, speed: { walk: 30 }, ab: [10, 10, 10, 10, 10, 10], langs: ['common'], cr: 0,
    traits: [trait('training', 'Выучка', 'владеет одним навыком (какой, решает мастер) и проверяет его с преимуществом')],
    actions: [hit('club', 'Дубинка', 2, [['1d4', 'blunt']])],
  },
  {
    alt: 'goblin-boss', page: 143, srd: true, type: 'fey', ac: 17, hp: '6d6', hpAvg: 21, speed: { walk: 30 }, ab: [10, 15, 10, 10, 8, 10], skills: { stealth: 6 }, senses: { darkvision: 60 },
    langs: ['common', 'goblin'], cr: 1,
    actions: [
      ...mix(2, 'scimitar', 'shortbow'),
      hit('scimitar', 'Скимитар', 4, [['1d6 + 2', 'slash']], { onHit: [{ id: 'adv', n: 'Атака с преимуществом', add: true, adv: true, dmg: [{ d: '1d4', t: 'slash' }] }] }),
      shot('shortbow', 'Короткий лук', 4, 80, [['1d6 + 2', 'pierce']], { long: 320, onHit: [{ id: 'adv', n: 'Атака с преимуществом', add: true, adv: true, dmg: [{ d: '1d4', t: 'pierce' }] }] }),
    ],
    bonus: [NIMBLE],
    reactions: [act('redirect-attack', 'Подставить другого', 'reaction', 'видимый враг атакует его: меняется местами с Маленьким или Средним союзником в 5 футах, и удар достаётся тому', { when: 'attacked' })],
  },
  {
    alt: 'mind-flayer', page: 214, ac: 15, hp: '18d8 + 18', hpAvg: 99, speed: { walk: 30, fly: 15, hover: true }, ab: [11, 12, 12, 19, 17, 17], saves: { dex: 4, int: 7, wis: 6, cha: 6 },
    skills: { arcana: 7, insight: 6, perception: 6, stealth: 4 }, res: ['psy'], senses: { darkvision: 120 }, langs: ['deep', 'undercommon'], cr: 7, init: 4,
    magic: { ab: 'int', dc: 15, mod: 4, comp: 'без компонентов', list: { 0: ['detect-thoughts'], 1: ['dominate-monster', 'plane-shift'] }, note: { 'plane-shift': 'только себя' } },
    traits: [TELE(120), MAGIC_RES],
    actions: [
      hit('tentacles', 'Щупальца', 7, [['4d8 + 4', 'psy']], { grab: ['medium', 14] }),
      save('extract-brain', 'Извлечь мозг', 'con', 15, [['10d10', 'pierce']], { half: true, note: 'одно существо, которое он держит щупальцами; урон опустил хиты до 0 — съел мозг и убил' }),
      save('mind-blast', 'Взрыв разума', 'int', 15, [['6d8 + 4', 'psy']], { half: true, recharge: 5, area: { shape: 'cone', size: 60 }, cond: [{ id: 'stunned', dur: '1 round' }], note: 'провал — ещё и ошеломлён до конца следующего хода мозгоеда; успех — только половина урона' }),
    ],
  },
  {
    alt: 'mage', page: 199, srd: true, ac: 15, hp: '18d8', hpAvg: 81, speed: { walk: 30 }, ab: [9, 14, 11, 17, 12, 11], saves: { int: 6, wis: 4 },
    skills: { arcana: 6, history: 6, perception: 4 }, langs: ['common'], cr: 6, note: 'знает ещё три языка',
    magic: { ab: 'int', dc: 14, mod: 3, comp: 'с компонентами', list: { 0: ['detect-magic', 'light', 'mage-armor', 'mage-hand', 'prestidigitation'], 2: ['fireball@4', 'invisibility'], 1: ['cone-of-cold', 'fly'] }, note: { 'mage-armor': 'уже учтены в его КД' } },
    actions: [multi(['burst', 3]), hit('burst', 'Чародейская вспышка', 6, [['3d8 + 3', 'force']], { far: 120 })],
    bonus: [act('misty-step', 'Туманный шаг', 'bonus', 'переносится до 30 футов на свободное место, которое видит', day(3))],
    reactions: [
      act('protective', 'Защитная магия', 'reaction', 'накладывает «Контрзаклинание» (Телосложение Сл 14) или «Щит» (+5 к КД до начала своего следующего хода), когда для них пришла пора', { ...day(3), when: ['see-cast', 'hit'] }),
    ],
  },
  {
    alt: 'beholder', page: 36, ac: 18, hp: '20d10 + 80', hpAvg: 190, speed: { walk: 5, fly: 40, hover: true }, ab: [16, 14, 18, 17, 15, 17], saves: { con: 9, wis: 7 },
    skills: { perception: 12 }, cimm: ['prone'], senses: { darkvision: 120 }, langs: ['deep', 'undercommon'], cr: 13, init: 12,
    traits: [LEGEND_RES(3)],
    actions: [
      multi(['eye-rays', 3]),
      hit('bite', 'Укус', 8, [['3d6 + 3', 'pierce']]),
      act('eye-rays', 'Луч глаза', 'action', 'случайный луч по видимой цели в 120 футах: бросьте к10, повтор в этом ходу перебросьте; сам луч — плиткой с этим номером', { range: 120, dmg: [{ d: '1d10', t: 'none' }] }),
      RAY(1, 'charm', 'Луч чар', 'wis', [['3d8', 'psy']], { half: true, cond: [{ id: 'charmed', dur: '1 h' }], note: 'провал — ещё и очарован на час или пока не получит урон' }),
      RAY(2, 'paralyze', 'Парализующий луч', 'con', [], { cond: [{ id: 'paralyzed', dur: '1 min' }], note: 'повторяет спасбросок в конце каждого своего хода' }),
      RAY(3, 'fear', 'Луч страха', 'wis', [['4d6', 'psy']], { half: true, cond: [{ id: 'frightened', dur: '1 round' }], note: 'провал — ещё и испуган до конца своего следующего хода' }),
      RAY(4, 'slow', 'Замедляющий луч', 'con', [['4d8', 'necro']], { half: true, note: 'провал — до конца следующего хода цели скорость вдвое меньше, реакций нет, за ход или действие, или бонусное действие' }),
      RAY(5, 'enervate', 'Изнуряющий луч', 'con', [['3d8', 'poi']], { half: true, cond: [{ id: 'poisoned', dur: '1 round' }], note: 'провал — отравлен до конца своего следующего хода и не лечится' }),
      RAY(6, 'telekinesis', 'Телекинетический луч', 'str', [], { cond: [{ id: 'restrained', dur: '1 round' }], note: 'провал — сдвинут до 30 футов куда угодно и опутан до начала следующего хода ужаса; Исполинских не берёт' }),
      RAY(7, 'sleep', 'Усыпляющий луч', 'wis', [], { cond: [{ id: 'unconscious', dur: '1 min' }], note: 'будит урон или сосед действием; конструкты и нежить не спят' }),
      RAY(8, 'petrify', 'Каменящий луч', 'con', [], { cond: [{ id: 'restrained' }], note: 'провал — опутан и в конце своего следующего хода спасается снова: успех — свободен, провал — окаменел' }),
      RAY(9, 'disintegrate', 'Распыляющий луч', 'dex', [['8d8', 'force']], { half: true, note: 'упал до 0 хитов — рассыпался пылью' }),
      RAY(10, 'death', 'Луч смерти', 'dex', [['10d10', 'necro']], { half: true, note: 'упал до 0 хитов — умер' }),
    ],
    bonus: [
      act('antimagic-cone', 'Конус антимагии', 'bonus', 'до начала своего следующего хода центральный глаз гасит магию в конусе 150 футов, и его собственные лучи там тоже', { area: { shape: 'cone', size: 150 } }),
    ],
    legendary: { n: 3, acts: [
      act('chomp', 'Кусать', 'auto', 'два укуса: бросьте оба', { atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '3d6 + 3', t: 'pierce' }] }),
      act('glare', 'Сверкнуть глазом', 'auto', 'один случайный «Луч глаза»', { range: 120, dmg: [{ d: '1d10', t: 'none' }] }),
    ] },
  },
  {
    alt: 'oni', page: 232, srd: true, type: 'fiend', ac: 17, hp: '14d10 + 42', hpAvg: 119, speed: { walk: 30, fly: 30, hover: true }, ab: [19, 11, 16, 14, 12, 15],
    saves: { dex: 3, con: 6, wis: 4, cha: 5 }, skills: { arcana: 5, deception: 8, perception: 4 }, res: ['cold'], senses: { darkvision: 60 }, langs: ['common', 'giant'], cr: 7,
    magic: { ab: 'cha', dc: 13, mod: 2, list: { 1: ['charm-person@2', 'darkness', 'gaseous-form', 'sleep'] } },
    actions: [
      ...mix(2, 'claw', 'ray'),
      hit('claw', 'Коготь', 7, [['1d12 + 4', 'slash'], ['2d8', 'necro']], { reach: 10 }),
      shot('ray', 'Луч кошмара', 5, 60, [['2d6 + 2', 'psy']], { cond: [{ id: 'frightened', dur: '1 round' }], note: 'цель испугана до начала следующего хода они; одну атаку может заменить заклинанием' }),
      act('shape', 'Смена облика', 'action', 'становится Маленьким или Средним гуманоидом, Большим великаном или снова собой; числа те же'),
      REGEN(10),
    ],
    bonus: [act('invisibility', 'Невидимость', 'bonus', 'становится невидимым: держит концентрацию', { cond: [{ id: 'invisible' }] })],
  },
  {
    alt: 'priest', page: 248, srd: true, ac: 13, hp: '7d8 + 7', hpAvg: 38, speed: { walk: 30 }, ab: [16, 10, 12, 13, 16, 13], skills: { medicine: 7, perception: 5, religion: 5 },
    langs: ['common'], cr: 2, note: 'знает ещё один язык',
    magic: { ab: 'wis', dc: 13, mod: 3, comp: 'с компонентами', list: { 0: ['light', 'thaumaturgy'], 1: ['spirit-guardians'] } },
    actions: [...mix(2, 'mace', 'flame'), hit('mace', 'Булава', 5, [['1d6 + 3', 'blunt'], ['2d4', 'rad']]), shot('flame', 'Сияющее пламя', 5, 60, [['2d10', 'rad']])],
    bonus: [act('divine-aid', 'Божественная помощь', 'bonus', 'накладывает одно из: «Благословение», «Рассеивание магии», «Лечащее слово», «Малое восстановление»', { ...day(3), heal: '2d4 + 3' })],
  },
  {
    alt: true, id: 'slaad-tadpole', n: 'Головастик прыгуна', en: 'Slaad Tadpole', type: 'aberration', size: 'tiny', align: 'cn', page: 284, ac: 12, hp: '3d4', hpAvg: 7,
    speed: { walk: 30, burrow: 10 }, ab: [7, 15, 10, 3, 5, 3], skills: { stealth: 4 }, res: ['acid', 'cold', 'fire', 'elec', 'snd'], senses: { darkvision: 60 }, cr: .125,
    note: 'понимает язык прыгунов, но не говорит',
    traits: [MAGIC_RES],
    actions: [hit('bite', 'Укус', 4, [['1d6 + 2', 'pierce']])],
  },
];
