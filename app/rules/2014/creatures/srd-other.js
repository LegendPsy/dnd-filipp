// Существа SRD 5.1 не звери, нужные классам и заклинаниям сейчас (карта механик П3, волна 1): четыре элементаля ПО 5
// (Призыв элементаля, Круг Земли и Луны), зомби (Круг Спор: «Сила спор» поднимает зомби). Цифры — SRD 5.1 (CC-BY-4.0),
// «Бестиарий» 2014; тексты свои. Сопротивление физическому урону «от немагического оружия» ядро у призванных пока
// не считает (нужен ответ «удар был магическим?»): оно записано в умении словами.

const NONMAGIC = (/** @type {string} */ id) => ({ id, prop: { nm: {} }, n: 'Крепкая плоть стихии', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' });
/** Последствие, которое бросают потом: хода не тратит. @param {string} id @param {string} n @param {string} d @param {string} t @param {string} note */
const after = (id, n, d, t, note) => ({ id, n, cost: 'free', dmg: [{ d, t }], note });
const ELEM_CIMM = ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'];

export const srdOther = [
  {
    id: 'air-elemental', n: 'Воздушный элементаль', en: 'Air Elemental', book: 'mm', srd: true, size: 'large', type: 'elemental', align: 'n',
    ac: 15, hp: '12d10 + 24', hpAvg: 90, speed: { fly: 90, hover: true },
    ab: { str: 14, dex: 20, con: 14, int: 6, wis: 10, cha: 6 },
    res: ['elec', 'snd'], imm: ['poi'], cimm: ELEM_CIMM,
    senses: { darkvision: 60, pp: 10 }, langs: ['auran'], cr: 5, xp: 1800,
    traits: [
      NONMAGIC('air-elemental-tough'),
      { id: 'air-elemental-form', n: 'Облик воздуха', note: 'может войти в пространство врага и остаться там; проходит через щель шириной в дюйм' },
    ],
    actions: [
      { id: 'air-elemental-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'air-elemental-slam', n: 2 }] },
      { id: 'air-elemental-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 5, dmg: [{ d: '2d8 + 5', t: 'blunt' }] },
      {
        id: 'air-elemental-whirlwind', n: 'Вихрь', cost: 'action', recharge: 4, save: { ab: 'str', dc: 13, half: true }, dmg: [{ d: '3d8 + 2', t: 'blunt' }], cond: [{ id: 'prone' }],
        note: 'каждый в его пространстве спасается Силой: провал — урон, отброшен на 20 футов в случайную сторону и падает ничком (удар о стену или пол — 1к6 за каждые 10 футов, кнопка «Удар о преграду»; брошенный в существо — тот спасается Ловкостью Сл 13 или получает то же и падает); успех — половина урона и остаётся на месте',
      },
      after('air-elemental-crash', 'Удар о преграду', '2d6', 'blunt', 'отброшенный Вихрем на 20 футов ударился о стену или пол: 1к6 за каждые 10 футов; пролетел только 10 — возьмите одну кость'),
    ],
  },
  {
    id: 'earth-elemental', n: 'Земляной элементаль', en: 'Earth Elemental', book: 'mm', srd: true, size: 'large', type: 'elemental', align: 'n',
    ac: 17, acNote: 'природный доспех', hp: '12d10 + 60', hpAvg: 126, speed: { walk: 30, burrow: 30 },
    ab: { str: 20, dex: 8, con: 20, int: 5, wis: 10, cha: 5 },
    vuln: ['snd'], imm: ['poi'], cimm: ['exhaustion', 'paralyzed', 'petrified', 'poisoned', 'unconscious'],
    senses: { darkvision: 60, tremorsense: 60, pp: 10 }, langs: ['terran'], cr: 5, xp: 1800,
    traits: [
      NONMAGIC('earth-elemental-tough'),
      { id: 'earth-elemental-glide', n: 'Скольжение сквозь землю', note: 'роет немагическую необработанную землю и камень, не тревожа их' },
      { id: 'earth-elemental-siege', n: 'Осадное чудище', note: 'предметам и строениям урон двойной' },
    ],
    actions: [
      { id: 'earth-elemental-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'earth-elemental-slam', n: 2 }] },
      { id: 'earth-elemental-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 8, reach: 10, dmg: [{ d: '2d8 + 5', t: 'blunt' }] },
    ],
  },
  {
    id: 'fire-elemental', n: 'Огненный элементаль', en: 'Fire Elemental', book: 'mm', srd: true, size: 'large', type: 'elemental', align: 'n',
    ac: 13, hp: '12d10 + 36', hpAvg: 102, speed: { walk: 50 },
    ab: { str: 10, dex: 17, con: 16, int: 6, wis: 10, cha: 7 },
    imm: ['fire', 'poi'], cimm: ELEM_CIMM,
    senses: { darkvision: 60, pp: 10 }, langs: ['ignan'], cr: 5, xp: 1800,
    traits: [
      NONMAGIC('fire-elemental-tough'),
      { id: 'fire-elemental-form', prop: { heat: { d: '1d10', t: 'fire' } }, n: 'Облик огня', note: 'проходит через щель в дюйм; кто касается его или бьёт вблизи — 1к10 огнём; входит в пространство врага: в первый раз за ход тот получает 1к10 огнём и загорается (1к10 огнём в начале каждого своего хода, пока кто-то не потушит действием)' },
      { id: 'fire-elemental-light', n: 'Свечение', note: 'яркий свет 30 футов и тусклый ещё 30' },
      { id: 'fire-elemental-water', n: 'Боится воды', note: 'за каждые 5 футов в воде или галлон воды на него — 1 урон холодом' },
    ],
    actions: [
      { id: 'fire-elemental-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'fire-elemental-touch', n: 2 }] },
      { id: 'fire-elemental-touch', n: 'Касание', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '2d6 + 3', t: 'fire' }], note: 'цель загорается: 1к10 огнём в начале каждого её хода, пока кто-то не потушит действием' },
      after('fire-elemental-heat', 'Коснулись огня', '1d10', 'fire', 'существо коснулось элементаля или попало по нему ближним ударом из 5 футов'),
      after('fire-elemental-enter', 'Вошёл в пространство', '1d10', 'fire', 'впервые за ход вошёл в пространство существа: оно получает урон и загорается'),
      after('fire-elemental-burn', 'Цель горит', '1d10', 'fire', 'в начале каждого хода горящего, пока кто-нибудь не потушит его действием'),
    ],
  },
  {
    id: 'water-elemental', n: 'Водяной элементаль', en: 'Water Elemental', book: 'mm', srd: true, size: 'large', type: 'elemental', align: 'n',
    ac: 14, acNote: 'природный доспех', hp: '12d10 + 48', hpAvg: 114, speed: { walk: 30, swim: 90 },
    ab: { str: 18, dex: 14, con: 18, int: 5, wis: 10, cha: 8 },
    res: ['acid'], imm: ['poi'], cimm: ELEM_CIMM,
    senses: { darkvision: 60, pp: 10 }, langs: ['aquan'], cr: 5, xp: 1800,
    traits: [
      NONMAGIC('water-elemental-tough'),
      { id: 'water-elemental-form', n: 'Облик воды', note: 'может войти в пространство врага и остаться там; проходит через щель шириной в дюйм' },
      { id: 'water-elemental-freeze', n: 'Замерзание', note: 'получив урон холодом, частично замерзает: скорость −20 футов до конца его следующего хода' },
    ],
    actions: [
      { id: 'water-elemental-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'water-elemental-slam', n: 2 }] },
      { id: 'water-elemental-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '2d8 + 4', t: 'blunt' }] },
      {
        id: 'water-elemental-whelm', n: 'Поглощение', cost: 'action', recharge: 4, save: { ab: 'str', dc: 15 }, dmg: [{ d: '2d8 + 4', t: 'blunt' }], cond: [{ id: 'grappled' }, { id: 'restrained' }],
        note: 'каждый в его пространстве спасается Силой: провал — урон, Большой и меньше схвачен (Сл 14), опутан и не может дышать, если не дышит водой; в начале каждого хода элементаля схваченные получают 2к8 + 4; держит одного Большого или двух Средних; успех — вытолкнут. Вытащить схваченного — действием, Сила Сл 14',
      },
      after('water-elemental-drown', 'Держит в воде', '2d8 + 4', 'blunt', 'в начале каждого своего хода: урон каждому, кого элементаль держит с Поглощения'),
    ],
  },
  {
    id: 'zombie', n: 'Зомби', en: 'Zombie', book: 'mm', srd: true, size: 'medium', type: 'undead', align: 'ne',
    ac: 8, hp: '3d8 + 9', hpAvg: 22, speed: { walk: 20 },
    ab: { str: 13, dex: 6, con: 16, int: 3, wis: 6, cha: 5 }, saves: { wis: 0 },
    imm: ['poi'], cimm: ['poisoned'],
    senses: { darkvision: 60, pp: 8 }, cr: 0.25, xp: 50,
    traits: [{ id: 'zombie-fortitude', prop: { fort: true }, n: 'Стойкость нежити', note: 'урон опустил до 0 (не излучение и не крит): спасбросок Телосложения Сл 5 + урон, успех — остаётся 1 хит' }],
    actions: [{ id: 'zombie-slam', n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: [{ d: '1d6 + 1', t: 'blunt' }] }],
    note: 'понимает языки, на которых говорил при жизни, но не говорит',
  },
];
