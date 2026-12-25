// Дьяволы для «Адского зова» («Руководство Занатара», стр. 159): дьявол с ПО не выше 6 на ячейке 5 круга, на круг выше ПО +1
// (до ПО 10 на ячейке 9 круга). Источник: «Бестиарий» 2014, все шесть — SRD 5.1 (CC-BY-4.0). Сверено с английским оригиналом
// (зеркало 5etools, bestiary-mm.json). Тексты свои. Бес (ПО 1) живёт в companions.js. Поле `sub: 'devil'` — подвид:
// по нему заклинание выбирает дьяволов среди исчадий. Дьяволы «Тома врагов» (нупперибо, меррегон, абишаи, ортон) не внесены:
// это имена мира Wizards не из SRD (правило нейтральных имён); при желании — отдельно, с нейтральными именами.
// Сопротивление немагическому оружию записано словами (ядро не спрашивает «удар магический?»).
// Русские названия — по dnd.su на память (компьютер не был подключён): сверить.

const RES = ['cold'];
const NONMAGIC = (/** @type {string} */ id) => ({ id, prop: { nm: { but: 'silver' } }, n: 'Шкура исчадия', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия, кроме посеребрённого (говорит мастер)' });
const MAGICRES = (/** @type {string} */ id) => ({ id, prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' });
const SIGHT = (/** @type {string} */ id) => ({ id, n: 'Дьявольское зрение', note: 'магическая тьма не мешает его тёмному зрению' });
const TELE = (/** @type {string} */ id) => ({ id, n: 'Телепатия 120 футов', note: 'мысленно говорит с существами, понимающими Инфернальный' });
/** Последствие, которое бросают потом: хода не тратит. @param {string} id @param {string} n @param {any[]} dmg @param {string} note @param {any} [o] */
const after = (id, n, dmg, note, o = {}) => ({ id, n, cost: 'free', dmg, note, ...o });
const melee = (/** @type {string} */ id, /** @type {string} */ n, /** @type {number} */ hit, /** @type {any[]} */ dmg, /** @type {any} */ o = {}) => ({ id, n, cost: 'action', atk: 'melee-weapon', hit, reach: 5, dmg, ...o });

export const devils = [
  {
    id: 'lemure', n: 'Лемур', en: 'Lemure', book: 'mm', srd: true, size: 'medium', type: 'fiend', sub: 'devil', align: 'le',
    ac: 7, hp: '3d8', hpAvg: 13, speed: { walk: 15 },
    ab: { str: 10, dex: 5, con: 11, int: 1, wis: 11, cha: 3 }, res: RES, imm: ['fire', 'poi'], cimm: ['charmed', 'frightened', 'poisoned'],
    senses: { darkvision: 120, pp: 10 }, cr: 0, xp: 10,
    traits: [
      { id: 'lemure-speech', n: 'Понимает Инфернальный', note: 'понимает Инфернальный, но не говорит' },
      SIGHT('lemure-sight'),
      { id: 'lemure-rebirth', n: 'Адское возрождение', note: 'умерший в Девяти Преисподних через 1к10 дней оживает со всеми хитами; не оживает, если его убило доброе существо под Благословением или останки окропили святой водой' },
    ],
    actions: [melee('lemure-fist', 'Кулак', 3, [{ d: '1d4', t: 'blunt' }])],
  },
  {
    id: 'spined-devil', n: 'Игольчатый дьявол', en: 'Spined Devil', book: 'mm', srd: true, size: 'small', type: 'fiend', sub: 'devil', align: 'le',
    ac: 13, acNote: 'природный доспех', hp: '5d6 + 5', hpAvg: 22, speed: { walk: 20, fly: 40 },
    ab: { str: 10, dex: 15, con: 12, int: 11, wis: 14, cha: 8 }, res: RES, imm: ['fire', 'poi'], cimm: ['poisoned'],
    senses: { darkvision: 120, pp: 12 }, langs: ['infernal'], cr: 2, xp: 450,
    traits: [
      NONMAGIC('spined-devil-nonmagic'),
      SIGHT('spined-devil-sight'),
      { id: 'spined-devil-flyby', n: 'Облёт', note: 'улетая из досягаемости врага, не провоцирует атаку' },
      { id: 'spined-devil-spines', n: 'Запас игл', note: 'в хвосте двенадцать игл; потраченные отрастают к концу продолжительного отдыха' },
      MAGICRES('spined-devil-magic-res'),
      TELE('spined-devil-telepathy'),
    ],
    actions: [
      { id: 'spined-devil-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'spined-devil-bite', n: 1 }, { a: 'spined-devil-fork', n: 1 }], note: 'укус и вилы' },
      { id: 'spined-devil-multi-spines', n: 'Мультиатака иглами', cost: 'action', multi: [{ a: 'spined-devil-spine', n: 2 }], note: 'две иглы из хвоста' },
      melee('spined-devil-bite', 'Укус', 2, [{ d: '2d4', t: 'slash' }]),
      melee('spined-devil-fork', 'Вилы', 2, [{ d: '1d6', t: 'pierce' }]),
      { id: 'spined-devil-spine', n: 'Игла из хвоста', cost: 'action', atk: 'ranged-weapon', hit: 4, range: 20, dmg: [{ d: '1d4 + 2', t: 'pierce' }, { d: '1d6', t: 'fire' }], use: { n: 12, on: 'long' }, note: 'дальность 20/80 футов; тратит одну иглу из двенадцати' },
    ],
  },
  {
    id: 'bearded-devil', n: 'Бородатый дьявол', en: 'Bearded Devil', book: 'mm', srd: true, size: 'medium', type: 'fiend', sub: 'devil', align: 'le',
    ac: 13, acNote: 'природный доспех', hp: '8d8 + 16', hpAvg: 52, speed: { walk: 30 },
    ab: { str: 16, dex: 15, con: 15, int: 9, wis: 11, cha: 11 }, saves: { str: 5, con: 4, wis: 2 }, res: RES, imm: ['fire', 'poi'], cimm: ['poisoned'],
    senses: { darkvision: 120, pp: 10 }, langs: ['infernal'], cr: 3, xp: 700,
    traits: [
      NONMAGIC('bearded-devil-nonmagic'),
      SIGHT('bearded-devil-sight'),
      MAGICRES('bearded-devil-magic-res'),
      { id: 'bearded-devil-steadfast', n: 'Стойкость', note: 'не может быть испуган, пока видит союзника в 30 футах' },
      TELE('bearded-devil-telepathy'),
    ],
    actions: [
      { id: 'bearded-devil-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'bearded-devil-beard', n: 1 }, { a: 'bearded-devil-glaive', n: 1 }], note: 'борода и глефа' },
      {
        ...melee('bearded-devil-beard', 'Борода', 5, [{ d: '1d8 + 2', t: 'pierce' }]), save: { ab: 'con', dc: 12 }, cond: [{ id: 'poisoned', dur: '1 min' }],
        note: 'только по существу; провал спасброска Телосложения Сл 12 — отравлено на минуту и не восстанавливает хиты; повторяет спасбросок в конце каждого своего хода',
      },
      {
        ...melee('bearded-devil-glaive', 'Глефа', 5, [{ d: '1d10 + 3', t: 'slash' }], { reach: 10 }), save: { ab: 'con', dc: 12 },
        note: 'существо, кроме нежити и конструкта, спасается Телосложением Сл 12 или получает адскую рану: в начале каждого своего хода теряет 1к10 хитов; каждое новое попадание глефой по раненому — ещё +1к10; рану закрывает Мудрость (Медицина) Сл 12 действием или магическое лечение',
      },
      after('bearded-devil-wound', 'Адская рана', [{ d: '1d10', t: 'none' }], 'в начале каждого хода раненого: 1к10 за каждое попадание глефой, после которого рана открылась или выросла; нажмите столько раз'),
    ],
  },
  {
    id: 'barbed-devil', n: 'Шипастый дьявол', en: 'Barbed Devil', book: 'mm', srd: true, size: 'medium', type: 'fiend', sub: 'devil', align: 'le',
    ac: 15, acNote: 'природный доспех', hp: '13d8 + 52', hpAvg: 110, speed: { walk: 30 },
    ab: { str: 16, dex: 17, con: 18, int: 12, wis: 14, cha: 14 }, saves: { str: 6, con: 7, wis: 5, cha: 5 }, skills: { deception: 5, insight: 5, perception: 8 },
    res: RES, imm: ['fire', 'poi'], cimm: ['poisoned'],
    senses: { darkvision: 120, pp: 18 }, langs: ['infernal'], cr: 5, xp: 1800,
    traits: [
      NONMAGIC('barbed-devil-nonmagic'),
      { id: 'barbed-devil-hide', n: 'Колючая шкура', note: 'в начале каждого своего хода наносит 1к10 колющего урона каждому, кто держит его в захвате' },
      SIGHT('barbed-devil-sight'),
      MAGICRES('barbed-devil-magic-res'),
      TELE('barbed-devil-telepathy'),
    ],
    actions: [
      { id: 'barbed-devil-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'barbed-devil-tail', n: 1 }, { a: 'barbed-devil-claw', n: 2 }], note: 'хвост и два когтя' },
      { id: 'barbed-devil-multi-flame', n: 'Мультиатака пламенем', cost: 'action', multi: [{ a: 'barbed-devil-flame', n: 2 }], note: 'дважды Метание пламени' },
      melee('barbed-devil-claw', 'Коготь', 6, [{ d: '1d6 + 3', t: 'pierce' }]),
      melee('barbed-devil-tail', 'Хвост', 6, [{ d: '2d6 + 3', t: 'pierce' }]),
      { id: 'barbed-devil-flame', n: 'Метание пламени', cost: 'action', atk: 'ranged-spell', hit: 5, range: 150, dmg: [{ d: '3d6', t: 'fire' }], note: 'горючий предмет, который не несут и не носят, загорается' },
      after('barbed-devil-spikes', 'Колючая шкура', [{ d: '1d10', t: 'pierce' }], 'в начале своего хода: урон каждому, кто держит дьявола в захвате'),
    ],
  },
  {
    id: 'chain-devil', n: 'Цепной дьявол', en: 'Chain Devil', book: 'mm', srd: true, size: 'medium', type: 'fiend', sub: 'devil', align: 'le',
    ac: 16, acNote: 'природный доспех', hp: '10d8 + 40', hpAvg: 85, speed: { walk: 30 },
    ab: { str: 18, dex: 15, con: 18, int: 11, wis: 12, cha: 14 }, saves: { con: 7, wis: 4, cha: 5 },
    res: RES, imm: ['fire', 'poi'], cimm: ['poisoned'],
    senses: { darkvision: 120, pp: 11 }, langs: ['infernal'], cr: 8, xp: 3900,
    traits: [NONMAGIC('chain-devil-nonmagic'), SIGHT('chain-devil-sight'), MAGICRES('chain-devil-magic-res'), TELE('chain-devil-telepathy')],
    actions: [
      { id: 'chain-devil-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'chain-devil-chain', n: 2 }, { a: 'chain-devil-animated', n: 4 }], note: 'две атаки цепями; каждая оживлённая цепь — ещё одна атака' },
      {
        ...melee('chain-devil-chain', 'Цепь', 8, [{ d: '2d6 + 4', t: 'slash' }], { reach: 10 }), cond: [{ id: 'grappled' }, { id: 'restrained' }],
        note: 'если дьявол ещё никого не держит — цель схвачена (вырваться Сл 14); пока держит, цель опутана и в начале каждого своего хода получает 2к6 колющего урона',
      },
      {
        ...melee('chain-devil-animated', 'Оживлённая цепь', 8, [{ d: '2d6 + 4', t: 'slash' }], { reach: 10 }), cond: [{ id: 'grappled' }, { id: 'restrained' }],
        note: 'только после «Оживить цепи», по одной атаке на каждую оживлённую цепь; цепь хватает одну свою цель (вырваться Сл 14) и, пока держит, не атакует',
      },
      after('chain-devil-grip', 'Цепь держит', [{ d: '2d6', t: 'pierce' }], 'в начале каждого хода того, кого держит цепь'),
      {
        id: 'chain-devil-animate', n: 'Оживить цепи', cost: 'action', use: { n: 1, on: 'short' }, range: 60,
        note: 'до четырёх видимых цепей в 60 футах, которые никто не несёт и не носит, обрастают лезвиями: КД 20, 20 хитов, сопротивление колющему, иммунитет к психической энергии и звуку; при Мультиатаке каждая атакует цепью; держа кого-то, не атакует; замирает на 0 хитов или когда дьявол недееспособен или умер',
      },
    ],
    reactions: [{
      id: 'chain-devil-mask', n: 'Пугающая личина', cost: 'reaction', when: 'start-turn-near', range: 30, save: { ab: 'wis', dc: 14 }, cond: [{ id: 'frightened' }],
      note: 'видимое существо начинает ход в 30 футах: дьявол кажется ему умершим близким или заклятым врагом; если оно видит дьявола — спасбросок Мудрости Сл 14 или испугано до конца своего хода',
    }],
  },
  {
    id: 'bone-devil', n: 'Костяной дьявол', en: 'Bone Devil', book: 'mm', srd: true, size: 'large', type: 'fiend', sub: 'devil', align: 'le',
    ac: 19, acNote: 'природный доспех', hp: '15d10 + 60', hpAvg: 142, speed: { walk: 40, fly: 40 },
    ab: { str: 18, dex: 16, con: 18, int: 13, wis: 14, cha: 16 }, saves: { int: 5, wis: 6, cha: 7 }, skills: { deception: 7, insight: 6 },
    res: RES, imm: ['fire', 'poi'], cimm: ['poisoned'],
    senses: { darkvision: 120, pp: 12 }, langs: ['infernal'], cr: 9, xp: 5000,
    traits: [NONMAGIC('bone-devil-nonmagic'), SIGHT('bone-devil-sight'), MAGICRES('bone-devil-magic-res'), TELE('bone-devil-telepathy')],
    actions: [
      { id: 'bone-devil-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'bone-devil-claw', n: 2 }, { a: 'bone-devil-sting', n: 1 }], note: 'два когтя и жало' },
      { id: 'bone-devil-multi-polearm', n: 'Мультиатака крюком', cost: 'action', multi: [{ a: 'bone-devil-polearm', n: 1 }, { a: 'bone-devil-sting', n: 1 }], note: 'древковое оружие с крюком и жало' },
      melee('bone-devil-claw', 'Коготь', 8, [{ d: '1d8 + 4', t: 'slash' }], { reach: 10 }),
      melee('bone-devil-polearm', 'Древковое оружие с крюком', 8, [{ d: '2d12 + 4', t: 'pierce' }], { reach: 10, cond: [{ id: 'grappled' }], note: 'есть не у каждого костяного дьявола, решает мастер; Огромный или меньше схвачен (вырваться Сл 14); пока держит, другую цель крюком не бьёт' }),
      {
        ...melee('bone-devil-sting', 'Жало', 8, [{ d: '2d8 + 4', t: 'pierce' }, { d: '5d6', t: 'poi' }], { reach: 10 }), save: { ab: 'con', dc: 14 }, cond: [{ id: 'poisoned', dur: '1 min' }],
        note: 'провал спасброска Телосложения Сл 14 — отравлено на минуту; повторяет спасбросок в конце каждого своего хода',
      },
    ],
  },
];
