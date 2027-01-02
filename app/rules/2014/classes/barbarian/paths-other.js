// Пути дикости других книг 2014: Буйный боец («Руководство приключенца по Побережью Мечей», стр. 121),
// Предок-хранитель, Глашатай бури, Фанатик («Руководство Занатара», стр. 9–11), Зверь и Дикая магия («Котёл Таши», стр. 24–26),
// Великан («Бигби: Слава великанов», стр. 10).
// Внесено заново из правил (этап F, тред «Сделать класс варвара»). Сверка: английский оригинал (зеркало 5etools,
// class-barbarian.json, источники SCAG, XGE, TCE, BGG). Русские названия сверены со страницами dnd.su.

import { BARBARIAN, RAGING, CON_DC, STR_DC, RAGE_DMG } from './parts.js';

/** @type {any} */
export const battlerager = {
  id: 'battlerager', n: 'Путь бушующего в бою', en: 'Path of the Battlerager', book: 'scag', page: 121, cls: BARBARIAN,
  levels: { 3: ['battlerager-armor'], 6: ['reckless-abandon'], 10: ['battlerager-charge'], 14: ['spiked-retribution'] },
  note: 'только дварфы; мастер может снять ограничение',
  feats: [
    {
      // В шипастом доспехе и в Ярости: бонусным действием рукопашная атака шипами (1к4 колющего, Сила) по цели в 5 футах;
      // успешный захват действием Атака — цель получает 3 колющего.
      id: 'battlerager-armor', n: 'Броня бушующего в бою', en: 'Battlerager Armor',
      acts: [
        { id: 'armor-spikes', n: 'Удар шипами доспеха', cost: 'bonus', if: `${RAGING} & gear:spiked-armor`, atk: 'melee-weapon', reach: 5, dmg: [{ d: '1d4', t: 'pierce' }] },
        { id: 'spiked-grapple', n: 'Захват шипами', cost: 'free', if: 'gear:spiked-armor', dmg: [{ d: '3', t: 'pierce' }], note: 'успешный захват действием Атака' },
      ],
    },
    // Безрассудная атака в Ярости — временные хиты, равные Телосложению (не меньше 1); исчезают, когда Ярость кончится.
    {
      id: 'reckless-abandon', n: 'Полное безрассудство', en: 'Reckless Abandon',
      acts: [{ id: 'reckless-abandon', n: 'Полное безрассудство', cost: 'free', if: `${RAGING} & act:reckless-attack`, tgt: { self: 'only' }, thp: 'max(1, mod.con)', eff: { id: 'reckless-abandon', dur: 'special', with: 'rage', end: ['temp-out'], temp: true }, note: 'вместе с Безрассудной атакой в Ярости; остатки исчезают с концом Ярости' }],
    },
    {
      // Рывок бонусным действием в Ярости.
      id: 'battlerager-charge', n: 'Налёт бушующего в бою', en: 'Battlerager Charge',
      acts: [{ id: 'battlerager-charge', n: 'Рывок', cost: 'bonus', if: RAGING, eff: { id: 'battlerager-charge', dur: 'special', end: 'turn-end', mods: [{ k: 'speed.dash', v: 1 }] } }],
    },
    {
      // Существо в 5 футах попало по вам рукопашной атакой — получает 3 колющего, если вы в Ярости, дееспособны и в шипастом доспехе.
      id: 'spiked-retribution', n: 'Шипованная расплата', en: 'Spiked Retribution',
      acts: [{ id: 'spiked-retribution', n: 'Шипованная расплата', cost: 'free', when: 'hit-melee', if: `${RAGING} & !cond:incapacitated & gear:spiked-armor`, dmg: [{ d: '3', t: 'pierce' }], note: 'урон атакующему в 5 футах' }],
    },
  ],
};

/** @type {any} */
export const ancestralGuardian = {
  id: 'ancestral-guardian', n: 'Путь предка-хранителя', en: 'Path of the Ancestral Guardian', book: 'xge', page: 9, cls: BARBARIAN,
  levels: { 3: ['ancestral-protectors'], 6: ['spirit-shield'], 10: ['consult-the-spirits'], 14: ['vengeful-ancestors'] },
  feats: [
    {
      // В Ярости первое существо, по которому вы попали атакой в свой ход, до начала вашего следующего хода атакует с помехой
      // всех, кроме вас, а тот, по кому оно попало (не вы), сопротивляется урону этой атаки.
      id: 'ancestral-protectors', n: 'Древние защитники', en: 'Ancestral Protectors',
      acts: [{ id: 'ancestral-protectors', n: 'Древние защитники', cost: 'auto', when: 'my-hit', if: `${RAGING} & turn:own`, use: { n: 1, on: 'turn' }, note: 'первое попадание в ваш ход: цель до начала вашего следующего хода атакует с помехой всех, кроме вас; её жертвы (кроме вас) сопротивляются урону; кончается с Яростью' }],
    },
    {
      // В Ярости видимое существо в 30 футах получает урон — реакцией урон меньше на 2к6 (3к6 с 10, 4к6 с 14).
      id: 'spirit-shield', n: 'Щит предков', en: 'Spirit Shield',
      acts: [{ id: 'spirit-shield', n: 'Щит предков', cost: 'reaction', when: 'ally-damage', if: RAGING, range: 30, roll: '(step(clvl, 6:2, 10:3, 14:4))d6', note: 'урон другого видимого существа в 30 футах меньше на выпавшее; с 14 уровня столько же урона силовым полем получает тот, кто атаковал' }],
    },
    {
      // «Гадание» или «Подсматривание» (Clairvoyance) без ячейки и материальных компонентов, Мудрость; потом — после короткого или продолжительного отдыха.
      id: 'consult-the-spirits', n: 'Совет предков', en: 'Consult the Spirits',
      res: [{ id: 'consult-the-spirits', n: 'Совет предков', max: 1, on: 'short' }],
      acts: [
        { id: 'consult-the-spirits-augury', n: 'Совет предков: Гадание', cost: '1 min', pay: [{ res: 'consult-the-spirits' }], spell: 'augury', ab: 'wis', note: 'без ячейки и материальных компонентов; раз до отдыха на оба заклинания' },
        { id: 'consult-the-spirits-clairvoyance', n: 'Совет предков: Подсматривание', cost: '10 min', pay: [{ res: 'consult-the-spirits' }], spell: 'clairvoyance', ab: 'wis', note: 'без ячейки и материальных компонентов; вместо датчика — невидимый дух предка; раз до отдыха на оба заклинания' },
      ],
    },
    // Щит предков уменьшил урон атаки — атакующий получает столько же урона силовым полем.
    {
      id: 'vengeful-ancestors', n: 'Мстительные предки', en: 'Vengeful Ancestors',
      acts: [{ id: 'vengeful-ancestors', n: 'Мстительные предки', cost: 'auto', when: 'ally-damage', if: RAGING, note: 'когда сработал Щит предков: атакующий получает урон силовым полем, равный предотвращённому Щитом предков' }],
    },
  ],
};

/** Глашатай бури: среда ауры (меняется на любом новом уровне варвара) — что делает аура, душа и ярость бури. */
const STORM_ENV = [
  {
    id: 'storm-desert', n: 'Пустыня',
    acts: [
      { id: 'storm-aura-desert', n: 'Аура бури: пустыня', cost: 'bonus', joins: ['rage'], if: RAGING, range: 'self', area: { shape: 'emanation', size: 10 }, dmg: [{ d: 'step(clvl, 3:2, 5:3, 10:4, 15:5, 20:6)', t: 'fire' }], note: 'все другие существа в ауре; срабатывает и само, когда впадаете в Ярость' },
      { id: 'storm-desert-ignite', n: 'Поджечь касанием', cost: 'action', at: 6, note: 'горючий предмет, который никто не несёт' },
      { id: 'raging-storm-desert', n: 'Неистовство бури: пустыня', cost: 'reaction', when: 'hit', at: 14, if: RAGING, save: { ab: 'dex', dc: CON_DC }, dmg: [{ d: 'clvl / 2', t: 'fire' }], note: 'существо в ауре попало по вам атакой; провал — урон' },
    ],
    mods: [{ k: 'res.fire', at: 6 }],
    note: 'с 6 уровня сильная жара вам нипочём',
  },
  {
    id: 'storm-sea', n: 'Море',
    acts: [
      { id: 'storm-aura-sea', n: 'Аура бури: море', cost: 'bonus', joins: ['rage'], if: RAGING, range: 'self', area: { shape: 'emanation', size: 10 }, tgt: { n: 1 }, save: { ab: 'dex', dc: CON_DC, half: true }, dmg: [{ d: '(step(clvl, 3:1, 10:2, 15:3, 20:4))d6', t: 'elec' }], note: 'одно другое видимое существо в ауре; срабатывает и само, когда впадаете в Ярость' },
      { id: 'raging-storm-sea', n: 'Неистовство бури: море', cost: 'reaction', when: 'my-hit', at: 14, if: RAGING, save: { ab: 'str', dc: CON_DC }, cond: [{ id: 'prone' }], note: 'попали атакой по существу в ауре; провал — сбито с ног волной' },
    ],
    mods: [{ k: 'res.elec', at: 6 }, { k: 'breathe.water', at: 6 }, { k: 'speed.swim', v: 30, at: 6 }],
  },
  {
    id: 'storm-tundra', n: 'Тундра',
    acts: [
      { id: 'storm-aura-tundra', n: 'Аура бури: тундра', cost: 'bonus', joins: ['rage'], if: RAGING, range: 'self', area: { shape: 'emanation', size: 10 }, tgt: { self: 'also', many: true }, thp: 'step(clvl, 3:2, 5:3, 10:4, 15:5, 20:6)', note: 'каждому выбранному в ауре, и вам; срабатывает и само, когда впадаете в Ярость' },
      { id: 'storm-tundra-freeze', n: 'Заморозить воду', cost: 'action', at: 6, note: 'куб 5 футов воды становится льдом на минуту; не выходит, если в кубе существо' },
      { id: 'raging-storm-tundra', n: 'Неистовство бури: тундра', cost: 'free', at: 14, if: `${RAGING} & did:storm-aura-tundra`, tgt: { n: 1 }, save: { ab: 'str', dc: CON_DC }, note: 'когда срабатывает аура: одно видимое существо в ней; провал — скорость 0 до начала вашего следующего хода' },
    ],
    mods: [{ k: 'res.cold', at: 6 }],
    note: 'с 6 уровня сильный холод вам нипочём',
  },
];

/** @type {any} */
export const stormHerald = {
  id: 'storm-herald', n: 'Путь буревестника', en: 'Path of the Storm Herald', book: 'xge', page: 10, cls: BARBARIAN,
  levels: { 3: ['storm-aura'], 6: ['storm-soul'], 10: ['shielding-storm'], 14: ['raging-storm'] },
  feats: [
    {
      // В Ярости аура 10 футов (не сквозь полное укрытие); срабатывает, когда впадаете в Ярость, и бонусным действием в каждый свой ход.
      // Среда — пустыня, море или тундра; её можно сменить на любом новом уровне варвара. Сл — 8 + бонус мастерства + Телосложение.
      id: 'storm-aura', n: 'Аура бури', en: 'Storm Aura',
      choose: [{ id: 'storm-env', n: 'Среда бури', from: { opts: STORM_ENV }, swap: 'level' }],
    },
    { id: 'storm-soul', n: 'Душа бури', en: 'Storm Soul', note: 'польза выбранной среды и без ауры: сопротивление, дыхание под водой и плавание, жара или холод' },
    // Выбранные существа в ауре сопротивляются тому же виду урона, что и вы от Души бури.
    { id: 'shielding-storm', n: 'Ограждающая буря', en: 'Shielding Storm', note: 'выбранные существа в ауре сопротивляются тому же урону, что вы от Души бури' },
    { id: 'raging-storm', n: 'Неистовство бури', en: 'Raging Storm', note: 'ответ бури по выбранной среде: кнопка «Неистовство бури»' },
  ],
};

/** @type {any} */
export const zealot = {
  id: 'zealot', n: 'Путь фанатика', en: 'Path of the Zealot', book: 'xge', page: 11, cls: BARBARIAN,
  levels: { 3: ['divine-fury', 'warrior-of-the-gods'], 6: ['fanatical-focus'], 10: ['zealous-presence'], 14: ['rage-beyond-death'] },
  feats: [
    {
      // В Ярости первое существо, по которому попали атакой оружием в свой ход, получает 1к6 + половина уровня варвара
      // некротической энергией или излучением (выбирается раз, при получении умения).
      id: 'divine-fury', n: 'Божественный гнев', en: 'Divine Fury',
      choose: [{ id: 'divine-fury-type', n: 'Вид урона', from: { opts: [{ id: 'divine-fury-necro', n: 'Некротическая энергия', data: { dmg: 'necro' } }, { id: 'divine-fury-rad', n: 'Излучение', data: { dmg: 'rad' } }] } }],
      acts: [{ id: 'divine-fury', n: 'Божественный гнев', cost: 'free', when: 'my-hit', if: `${RAGING} & atk:weapon & turn:own`, use: { n: 1, on: 'turn' }, dmg: [{ d: '1d6 + clvl / 2', t: '$divine-fury-type.dmg' }], note: 'первое попадание атакой оружием в ваш ход' }],
    },
    { id: 'warrior-of-the-gods', n: 'Воин богов', en: 'Warrior of the Gods', note: 'заклинанию, которое только возвращает вас к жизни (не нежитью), не нужны материальные компоненты' },
    {
      // В Ярости провалили спасбросок — перебросить и взять новый; раз за Ярость.
      id: 'fanatical-focus', n: 'Концентрация фанатика', en: 'Fanatical Focus',
      acts: [{ id: 'fanatical-focus', n: 'Концентрация фанатика', hook: 'reroll-fail', cost: 'free', when: 'fail-save', if: RAGING, use: { n: 1, on: 'rage' }, note: 'перебросить проваленный спасбросок, взять новый; раз за одну Ярость' }],
    },
    {
      // Бонусным действием: до десяти других существ в 60 футах, которые слышат вас, — преимущество на атаки и спасброски
      // до начала вашего следующего хода. Раз до продолжительного отдыха.
      id: 'zealous-presence', n: 'Фанатичное присутствие', en: 'Zealous Presence',
      acts: [{ id: 'zealous-presence', n: 'Фанатичное присутствие', cost: 'bonus', use: { n: 1, on: 'long' }, range: 60, tgt: { n: 10 }, note: 'другие существа, которые слышат вас: преимущество на атаки и спасброски до начала вашего следующего хода' }],
    },
    { id: 'rage-beyond-death', n: 'Ярость превыше смерти', en: 'Rage beyond Death', lifts: ['rage'], mods: [{ k: 'zero.awake', if: RAGING }, { k: 'zero.hold', if: RAGING }], note: 'в Ярости 0 хитов не лишает сознания; спасброски от смерти идут, но умираете только когда Ярость кончится и хитов всё ещё 0' },
  ],
};

/** @type {any} */
export const beast = {
  id: 'beast', n: 'Путь зверя', en: 'Path of the Beast', book: 'tce', page: 24, cls: BARBARIAN,
  levels: { 3: ['form-of-the-beast'], 6: ['bestial-soul'], 10: ['infectious-fury'], 14: ['call-the-hunt'] },
  feats: [
    {
      // Впадая в Ярость, выбираете природное оружие (простое рукопашное, Сила): укус 1к8 колющего (раз в ход лечит бонус мастерства,
      // если хитов меньше половины), когти 1к6 рубящего (раз в ход ещё одна атака когтями в том же действии), хвост 1к8 колющего
      // с досягаемостью (реакцией к8 к КД против видимого атакующего в 10 футах).
      id: 'form-of-the-beast', n: 'Форма зверя', en: 'Form of the Beast',
      acts: [
        {
          id: 'beast-bite', n: 'Форма зверя: укус', cost: 'free', if: RAGING,
          eff: { id: 'beast-bite', dur: '1 min', with: 'rage', acts: [
            { id: 'bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', reach: 5, dmg: [{ d: '1d8', t: 'pierce' }], note: 'раз в ход, если хитов меньше половины и укус нанёс урон, — лечитесь на бонус мастерства' },
            { id: 'bite-heal', n: 'Укус лечит', cost: 'free', when: 'my-hit', if: 'hp:under & with:bite', use: { n: 1, on: 'turn' }, tgt: { self: 'only' }, heal: 'pb' },
          ] },
        },
        {
          id: 'beast-claws', n: 'Форма зверя: когти', cost: 'free', if: RAGING,
          eff: { id: 'beast-claws', dur: '1 min', with: 'rage', acts: [{ id: 'claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', reach: 5, moreAtk: 1, dmg: [{ d: '1d6', t: 'slash' }], note: 'рука должна быть пуста; раз в ход в действии Атака — ещё одна атака когтями' }] },
        },
        {
          id: 'beast-tail', n: 'Форма зверя: хвост', cost: 'free', if: RAGING,
          eff: { id: 'beast-tail', dur: '1 min', with: 'rage', acts: [
            { id: 'tail', n: 'Хвост', cost: 'action', atk: 'melee-weapon', reach: 10, dmg: [{ d: '1d8', t: 'pierce' }], note: 'досягаемость' },
            { id: 'tail-swipe', n: 'Взмах хвостом', cost: 'reaction', when: 'hit', roll: '1d8', note: 'видимый атакующий в 10 футах: выпавшее прибавляется к КД против этой атаки' },
          ] },
        },
      ],
      note: 'облик выбирается заново каждый раз, когда впадаете в Ярость; с 6 уровня природное оружие магическое',
    },
    {
      // Природное оружие магическое. После короткого или продолжительного отдыха — одна польза до следующего отдыха:
      // плавание = ходьба и дыхание под водой; лазание = ходьба (и по потолку без проверок); прыжок дальше на итог Атлетики.
      id: 'bestial-soul', n: 'Звериная душа', en: 'Bestial Soul',
      modes: [{ id: 'bestial-soul', n: 'Звериная душа', set: 'short', opts: [{ id: 'swim', n: 'Плавание' }, { id: 'climb', n: 'Лазание' }, { id: 'jump', n: 'Прыжок' }] }],
      mods: [
        // природное оружие Пути зверя преодолевает сопротивление и иммунитет немагическим атакам
        { k: 'atk.magic', if: 'with:bite|claws|tail' },
        { k: 'speed.swim', v: 'speed.walk', if: 'mode:bestial-soul=swim' },
        { k: 'breathe.water', if: 'mode:bestial-soul=swim' },
        { k: 'speed.climb', v: 'speed.walk', if: 'mode:bestial-soul=climb' },
        { k: 'say.speed', v: 'раз в ход проверка Силы (Атлетика): прыжок длиннее на столько футов, сколько вышло', if: 'mode:bestial-soul=jump' },
      ],
      note: 'прыжок: раз в ход проверка Силы (Атлетика), прыжок длиннее на её итог',
    },
    {
      // В Ярости попали природным оружием: спасбросок Мудрости (8 + Телосложение + бонус мастерства) или — реакцией атакует
      // другого по вашему выбору, или 2к12 психической энергией. Раз — бонус мастерства до продолжительного отдыха.
      id: 'infectious-fury', n: 'Заразная ярость', en: 'Infectious Fury',
      acts: [{ id: 'infectious-fury', n: 'Заразная ярость', cost: 'free', when: 'my-hit', if: `${RAGING} & with:bite|claws|tail`, use: { n: 'pb', on: 'long' }, save: { ab: 'wis', dc: CON_DC }, dmg: [{ d: '2d12', t: 'psy', apart: true }], note: 'только природным оружием; вместо урона можно заставить цель реакцией атаковать другое существо по вашему выбору' }],
    },
    {
      // Впадая в Ярость: союзники в 30 футах, не больше Телосложения (не меньше 1); по 5 временных хитов за каждого согласного;
      // до конца Ярости они раз в ход +1к6 к урону попавшей атаки. Раз — бонус мастерства до продолжительного отдыха.
      id: 'call-the-hunt', n: 'Зов охоты', en: 'Call the Hunt',
      acts: [{ id: 'call-the-hunt', n: 'Зов охоты', cost: 'free', if: RAGING, use: { n: 'pb', on: 'long' }, range: 30, tgt: { n: 'max(1, mod.con)' }, upTo: { n: 'max(1, mod.con)', ask: 'Сколько союзников согласились?' }, thp: '5 * n', thpOwn: true, note: '5 временных хитов вам за каждого согласного; каждый из них до конца Ярости раз в ход +1к6 к урону попавшей атаки' }],
    },
  ],
};

/** Умение, на котором держатся строки таблицы: кончилась Ярость или выпала новая строка — кончаются и они. */
const SURGE = 'barbarian-wild-surge';
/** До конца Ярости, пока держится эта строка таблицы. */
const row = (/** @type {string} */ id, /** @type {any} */ x) => ({ id, dur: '1 min', with: SURGE, ...x });

/**
 * Строки таблицы «Дикая магия» варвара (к8): что можно, когда строка выпала (TCE, стр. 26). Сл — 8 + бонус мастерства + Телосложение.
 * first 'free' — сразу и без действия, потом до конца Ярости бонусным действием; 'only' — один раз за Ярость.
 */
const WILD_ACTS = [
  { id: 'barb-surge-1', n: 'Теневые щупальца', cost: 'free', spot: 'window', first: 'only', range: 30, save: { ab: 'con', dc: CON_DC }, dmg: [{ d: '1d12', t: 'necro' }], thp: '1d12', thpOwn: true, note: 'любые видимые существа в 30 футах на ваш выбор; вам 1к12 временных хитов' },
  { id: 'barb-surge-2', n: 'Телепорт', cost: 'bonus', spot: 'window', first: 'free', range: 30, note: 'в свободное место, которое видите, в 30 футах; первый раз сразу, потом до конца Ярости бонусным действием в свой ход' },
  { id: 'barb-surge-3', n: 'Взрывной дух', cost: 'bonus', spot: 'window', first: 'free', range: 30, save: { ab: 'dex', dc: CON_DC }, dmg: [{ d: '1d6', t: 'force' }], note: 'дух появляется в 5 футах от видимого существа в 30 футах и в конце хода взрывается: спасбросок у всех в 5 футах от духа; потом до конца Ярости бонусным действием' },
  {
    id: 'barb-surge-4', n: 'Оружие силы', cost: 'free', spot: 'window', first: 'only',
    eff: row('barb-surge-4', { weapon: {}, mods: [{ k: 'weapon.type.force' }, { k: 'weapon.light' }, { k: 'weapon.thrown', v: 20 }, { k: 'weapon.returns' }] }),
    note: 'до конца Ярости одно оружие в руке: урон силовым полем, лёгкое, метательное 20/60, возвращается в руку в конце хода',
  },
  {
    id: 'barb-surge-5', n: 'Магическое возмездие', cost: 'free', spot: 'window', first: 'only',
    eff: row('barb-surge-5', { acts: [{ id: 'barb-surge-5-hit', n: 'Магическое возмездие: удар', cost: 'free', when: 'hit', dmg: [{ d: '1d6', t: 'force' }], note: 'существо попало по вам атакой: оно получает 1к6 силовым полем' }] }),
    note: 'до конца Ярости каждый, кто попал по вам атакой, получает 1к6 урона силовым полем',
  },
  { id: 'barb-surge-6', n: 'Защитные огни', cost: 'free', spot: 'window', first: 'only', eff: row('barb-surge-6', { mods: [{ k: 'ac', v: 1 }] }), note: 'до конца Ярости +1 к КД вам и союзникам в 10 футах от вас' },
  { id: 'barb-surge-7', n: 'Цветы и лозы', cost: 'free', spot: 'window', first: 'only', eff: row('barb-surge-7', {}), note: 'до конца Ярости земля в 15 футах вокруг вас труднопроходима для врагов' },
  { id: 'barb-surge-8', n: 'Луч света', cost: 'bonus', spot: 'window', first: 'free', range: 30, tgt: { n: 1 }, save: { ab: 'con', dc: CON_DC }, dmg: [{ d: '1d6', t: 'rad' }], cond: [{ id: 'blinded', dur: 'special' }], note: 'другое видимое существо в 30 футах; провал: ещё и ослеплено до начала вашего следующего хода; потом до конца Ярости бонусным действием' },
];

/** @type {any} */
export const wildMagic = {
  id: 'wild-magic-barbarian', n: 'Путь дикой магии', en: 'Path of Wild Magic', book: 'tce', page: 25, cls: BARBARIAN,
  levels: { 3: ['magic-awareness', 'barbarian-wild-surge'], 6: ['bolstering-magic'], 10: ['unstable-backlash'], 14: ['controlled-surge'] },
  feats: [
    {
      // Действием до конца следующего хода знаете, где заклинания и магические вещи в 60 футах (не за полным укрытием), и школу заклинания.
      id: 'magic-awareness', n: 'Магическая осведомлённость', en: 'Magic Awareness',
      acts: [{ id: 'magic-awareness', n: 'Магическая осведомлённость', cost: 'action', use: { n: 'pb', on: 'long' }, range: 'self', area: { shape: 'sphere', size: 60 }, note: 'до конца следующего хода: где заклинания и магические вещи не за полным укрытием, школа заклинания' }],
    },
    {
      // Впадая в Ярость, бросаете к8 по таблице дикой магии.
      id: 'barbarian-wild-surge', n: 'Всплеск дикости', en: 'Wild Surge',
      // раз за Ярость: новая Ярость — новый бросок; с 14 уровня две кости на выбор
      acts: [{
        id: SURGE, n: 'Всплеск дикости', cost: 'free', spot: 'bar', if: RAGING, use: { n: 1, on: 'rage' }, roll: '1d8', twice: 'controlled-surge',
        table: WILD_ACTS.map((a, i) => [i + 1, i + 1, a.n, a.id]),
        eff: { id: SURGE, dur: '1 min', with: 'rage', rows: 'one', acts: WILD_ACTS },
        note: 'когда впадаете в Ярость; строка таблицы действует до конца Ярости',
      }],
    },
    {
      // Действием касаетесь существа (или себя): 10 минут +1к3 к атакам и проверкам; или вернуть ячейку круга не выше к3.
      // Одно существо — раз до продолжительного отдыха. Раз — бонус мастерства до продолжительного отдыха.
      id: 'bolstering-magic', n: 'Поддерживающая магия', en: 'Bolstering Magic',
      res: [{ id: 'bolstering-magic', n: 'Поддерживающая магия', max: 'pb', on: 'long' }],
      acts: [
        { id: 'bolstering-magic', n: 'Поддерживающая магия', cost: 'action', pay: [{ res: 'bolstering-magic' }], range: 'touch', tgt: { n: 1, self: true }, eff: { id: 'bolstering-magic', dur: '10 min', mods: [{ k: 'atk.all', v: '1d3' }, { k: 'check.all', v: '1d3' }] }, note: 'касание, можно себя: 10 минут +1к3 к каждой атаке и проверке характеристики' },
        { id: 'bolstering-magic-slot', n: 'Поддерживающая магия: ячейка', cost: 'action', pay: [{ res: 'bolstering-magic' }], range: 'touch', roll: '1d3', note: 'касание, можно себя: вернуть одну потраченную ячейку круга не выше выпавшего на к3; одно существо раз до продолжительного отдыха' },
      ],
    },
    {
      // В Ярости сразу после урона или проваленного спасброска — реакцией бросок по таблице; новая строка заменяет прежнюю.
      id: 'unstable-backlash', n: 'Нестабильная отдача', en: 'Unstable Backlash',
      acts: [{ id: 'unstable-backlash', n: 'Нестабильная отдача', cost: 'reaction', when: ['damage', 'fail-save'], if: RAGING, redo: { act: SURGE }, note: 'снова бросок по таблице; новая строка заменяет прежнюю' }],
    },
    { id: 'controlled-surge', n: 'Контролируемый всплеск', en: 'Controlled Surge', lifts: ['barbarian-wild-surge'], note: 'по таблице бросаете дважды и выбираете; выпало одинаковое — любая строка' },
  ],
};

/** Стихии «Стихийного тесака». */
const CLEAVER = [{ id: 'acid', n: 'Кислота' }, { id: 'cold', n: 'Холод' }, { id: 'fire', n: 'Огонь' }, { id: 'snd', n: 'Звук' }, { id: 'elec', n: 'Электричество' }];

/** @type {any} */
export const giant = {
  id: 'giant', n: 'Путь великана', en: 'Path of the Giant', book: 'bgg', page: 10, cls: BARBARIAN,
  levels: { 3: ['giant-power', 'giants-havoc'], 6: ['elemental-cleaver'], 10: ['mighty-impel'], 14: ['demiurgic-colossus'] },
  feats: [
    {
      // Великаний язык (или другой, если уже знаете); заговор «Искусство друидов» или «Чудотворство», Мудрость.
      id: 'giant-power', n: 'Сила великана', en: 'Giant Power',
      mods: [{ k: 'lang.giant' }],
      choose: [{ id: 'giant-power-lang', n: 'Другой язык вместо Великаньего', have: 'lang.giant', from: { langs: 'any' } }, { id: 'giant-power-cantrip', n: 'Заговор', from: { spells: { ids: ['druidcraft', 'thaumaturgy'], lvl: [0] } }, ab: 'wis' }],
      note: 'если Великаний уже знаете — другой язык на выбор',
    },
    {
      // В Ярости: метательное оружие на Силе — + урон Ярости и при броске; досягаемость +5 футов; меньше Большого — Большой.
      id: 'giants-havoc', n: 'Великанье разрушение', en: "Giant's Havoc", lifts: ['rage'],
      mods: [
        { k: 'dmg.ranged-weapon', v: RAGE_DMG, if: `${RAGING} & weapon:thrown & ab:str` },
        { k: 'reach', v: 5, if: RAGING },
        { k: 'size.min', v: 3, if: RAGING },
      ],
      note: 'досягаемость +5 футов; Большим — только если хватает места',
    },
    {
      // Впадая в Ярость, оружие в руке: кислота, холод, огонь, звук или электричество; +1к6 этого вида (2к6 с 14),
      // метательное 20/60, возвращается в руку. Бонусным действием можно сменить вид.
      id: 'elemental-cleaver', n: 'Стихийный тесак', en: 'Elemental Cleaver',
      acts: [
        {
          id: 'elemental-cleaver', n: 'Стихийный тесак', cost: 'free', if: RAGING,
          eff: {
            id: 'elemental-cleaver', dur: '1 min', with: 'rage', weapon: {},
            mods: [{ k: 'weapon.thrown', v: 20 }, { k: 'weapon.returns' }],
            pick: CLEAVER.map((t) => ({ id: t.id, n: t.n, mods: [{ k: `weapon.type.${t.id}` }, { k: 'dmg.dice.weapon', v: '(step(clvl, 6:1, 14:2))d6', t: t.id }] })),
          },
          note: 'когда впадаете в Ярость: одно оружие в руке наносит урон выбранной стихии, ещё +1к6 (с 14 уровня +2к6) этой стихии, метательное 20/60 и сразу возвращается в руку',
        },
        { id: 'elemental-cleaver-swap', n: 'Сменить стихию тесака', cost: 'bonus', if: `${RAGING} & act:elemental-cleaver`, redo: { act: 'elemental-cleaver' }, note: 'то же оружие, другая стихия' },
      ],
    },
    {
      // Бонусным действием в Ярости: Среднее или меньшее существо в досягаемости — в свободное место в 30 футах;
      // несогласное — спасбросок Силы (8 + бонус мастерства + Сила). Падает, если там не на чем стоять.
      id: 'mighty-impel', n: 'Пробуждение мощи', en: 'Mighty Impel',
      acts: [{ id: 'mighty-impel', n: 'Пробуждение мощи', cost: 'bonus', if: RAGING, tgt: { n: 1 }, save: { ab: 'str', dc: STR_DC }, note: 'существо в досягаемости (Среднее и меньше, с 14 уровня Большое) — в видимое свободное место в 30 футах; там не на чем стоять — падает и сбито с ног' }],
    },
    { id: 'demiurgic-colossus', n: 'Демиург-колосс', en: 'Demiurgic Colossus', lifts: ['mighty-impel', 'elemental-cleaver'], mods: [{ k: 'reach', v: 5, if: RAGING }], note: 'в Ярости досягаемость +10 футов, размер Большой или Огромный на выбор; Пробуждение мощи — Большие и меньше; Стихийный тесак 2к6' },
  ],
};

/** Пути других книг по порядку. */
export const pathsOther = [battlerager, ancestralGuardian, stormHerald, zealot, beast, wildMagic, giant];
