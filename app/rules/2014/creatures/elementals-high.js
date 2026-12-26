// Стихийные ПО 3–7 и небожители ПО 4–5 для «Призыва элементаля» (ПО 5 и выше на старших ячейках: 5 круг — ПО 5, 6 — ПО 6,
// 7 — ПО 7 и далее) и «Призыва небожителя» (7 круг — ПО до 4, 9 круг — ПО до 5). Источники: «Бестиарий» 2014 (саламандра, ксорн,
// невидимый охотник, коатль, единорог — SRD 5.1, CC-BY-4.0; водяной дух и галеб дур не из SRD) и «Том врагов Морденкайнена»
// (четыре мирмидона). Сверено с английским оригиналом (зеркало 5etools, bestiary-mm/mtf.json). Тексты свои.
// Русские названия — по dnd.su на память, сверить при включённом компьютере. Элементаль от «Призыва элементаля» после
// потери концентрации становится враждебным — это словами в заклинании.

import { innate } from './innate.js';

const INNATE = {
  couatl: innate('couatl', { ab: 'cha', dc: 14, mod: 4, comp: 'только словесные компоненты' }, {
    0: ['detect-evil-and-good', 'detect-magic', 'detect-thoughts'],
    3: ['bless', 'create-food-and-water', 'cure-wounds', 'lesser-restoration', 'protection-from-poison', 'sanctuary', 'shield'],
    1: ['dream', 'greater-restoration', 'scrying'],
  }),
  unicorn: innate('unicorn', { ab: 'cha', dc: 14, mod: 3, comp: 'без компонентов' }, { 0: ['detect-evil-and-good', 'druidcraft', 'pass-without-trace'], 1: ['calm-emotions', 'dispel-evil-and-good', 'entangle'] }),
};

const NONMAGIC = (/** @type {string} */ id) => ({ id, prop: { nm: {} }, n: 'Крепкая плоть стихии', note: 'сопротивление дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' });
const MAGICWEAP = (/** @type {string} */ id) => ({ id, prop: { magicAtk: true }, n: 'Магическое оружие', note: 'его атаки оружием считаются магическими' });
const ELEM_CIMM = ['exhaustion', 'grappled', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'unconscious'];
const MYR_CIMM = ['paralyzed', 'petrified', 'poisoned', 'prone'];
const melee = (/** @type {string} */ id, /** @type {string} */ n, /** @type {number} */ hit, /** @type {any[]} */ dmg, /** @type {any} */ o = {}) => ({ id, n, cost: 'action', atk: 'melee-weapon', hit, reach: 5, dmg, ...o });
/** Последствие, которое бросают потом: хода не тратит. @param {string} id @param {string} n @param {any[]} dmg @param {string} note @param {any} [o] */
const after = (id, n, dmg, note, o = {}) => ({ id, n, cost: 'free', dmg, note, ...o });
const MYR_LANG = { id: 'myrmidon-lang', n: 'Языки', note: 'кроме языка стихии знает один язык по выбору создателя' };

export const elementalsHigh = [
  // ——— Стихийные ———
  {
    id: 'water-weird', n: 'Водяной дух', en: 'Water Weird', book: 'mm', size: 'large', type: 'elemental', align: 'n',
    ac: 13, hp: '9d10 + 9', hpAvg: 58, speed: { walk: 0, swim: 60 },
    ab: { str: 17, dex: 16, con: 13, int: 11, wis: 10, cha: 10 }, res: ['fire'], imm: ['poi'], cimm: ['exhaustion', 'grappled', 'paralyzed', 'poisoned', 'restrained', 'prone', 'unconscious'],
    senses: { blindsight: 30, pp: 10 }, cr: 3, xp: 700,
    traits: [
      NONMAGIC('water-weird-nonmagic'),
      { id: 'water-weird-speech', n: 'Понимает Акван', note: 'понимает Акван, но не говорит' },
      { id: 'water-weird-invisible', n: 'Невидим в воде', note: 'полностью погружённый в воду, невидим' },
      { id: 'water-weird-bound', n: 'Привязан к воде', note: 'умирает, если покинет воду, к которой привязан, или та будет уничтожена' },
    ],
    actions: [{
      ...melee('water-weird-constrict', 'Удушение', 5, [{ d: '3d6 + 3', t: 'blunt' }], { reach: 10 }), cond: [{ id: 'grappled' }, { id: 'restrained' }],
      note: 'Средний или меньше схвачен (освободиться Сл 13) и подтянут на 5 футов; пока держит, цель опутана, дух пытается её утопить и не душит других',
    }],
  },
  {
    id: 'salamander', n: 'Саламандра', en: 'Salamander', book: 'mm', srd: true, size: 'large', type: 'elemental', align: 'ne',
    ac: 15, acNote: 'природный доспех', hp: '12d10 + 24', hpAvg: 90, speed: { walk: 30 },
    ab: { str: 18, dex: 14, con: 15, int: 11, wis: 10, cha: 12 }, imm: ['fire'], vuln: ['cold'],
    senses: { darkvision: 60, pp: 10 }, langs: ['ignan'], cr: 5, xp: 1800,
    traits: [
      NONMAGIC('salamander-nonmagic'),
      { id: 'salamander-heat', prop: { heat: { d: '2d6', t: 'fire' } }, n: 'Раскалённое тело', note: 'тот, кто коснулся саламандры или попал по ней ближним ударом из 5 футов, получает 2к6 огня' },
      { id: 'salamander-weapons', n: 'Раскалённое оружие', note: 'металлическое оружие саламандры в ближнем бою добавляет 1к6 огня (в атаке уже учтено)' },
    ],
    actions: [
      { id: 'salamander-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'salamander-spear', n: 1 }, { a: 'salamander-tail', n: 1 }], note: 'копьё и хвост' },
      melee('salamander-spear', 'Копьё', 7, [{ d: '2d6 + 4', t: 'pierce' }, { d: '1d6', t: 'fire' }], { note: 'или метание 20/60 футов; двумя руками в ближнем бою 2к8 + 4 колющего', onHit: [{ id: 'two', n: 'двумя руками', dmg: [{ d: '2d8 + 4', t: 'pierce' }] }] }),
      { ...melee('salamander-tail', 'Хвост', 7, [{ d: '2d6 + 4', t: 'blunt' }, { d: '2d6', t: 'fire' }], { reach: 10 }), cond: [{ id: 'grappled' }, { id: 'restrained' }], note: 'цель схвачена (освободиться Сл 14); пока держит, цель опутана, хвост всегда попадает, а другие цели хвостом не бить' },
      after('salamander-touched', 'Коснулись саламандры', [{ d: '2d6', t: 'fire' }], 'существо коснулось саламандры или попало по ней ближним ударом из 5 футов'),
    ],
  },
  {
    id: 'xorn', n: 'Ксорн', en: 'Xorn', book: 'mm', srd: true, size: 'medium', type: 'elemental', align: 'n',
    ac: 19, acNote: 'природный доспех', hp: '7d8 + 42', hpAvg: 73, speed: { walk: 20, burrow: 20 },
    ab: { str: 17, dex: 10, con: 22, int: 11, wis: 10, cha: 11 }, skills: { perception: 6, stealth: 3 },
    senses: { darkvision: 60, tremorsense: 60, pp: 16 }, langs: ['terran'], cr: 5, xp: 1800,
    traits: [
      { id: 'xorn-nonmagic', prop: { nm: { t: ['pierce', 'slash'], but: 'adamantine' } }, n: 'Крепкая плоть стихии', note: 'сопротивление колющему и рубящему урону от немагического оружия, кроме адамантинового (говорит мастер)' },
      { id: 'xorn-glide', n: 'Скольжение сквозь землю', note: 'роет немагическую необработанную землю и камень, не тревожа их' },
      { id: 'xorn-camo', n: 'Каменный камуфляж', mods: [{ k: 'adv.skill-stealth', if: 'terrain:rocky' }], note: 'преимущество на Ловкость (Скрытность), чтобы спрятаться в скалах' },
      { id: 'xorn-sense', n: 'Чутьё на сокровища', note: 'по запаху находит драгоценные металлы и камни в 60 футах' },
    ],
    actions: [
      { id: 'xorn-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'xorn-claw', n: 3 }, { a: 'xorn-bite', n: 1 }], note: 'три когтя и укус' },
      melee('xorn-claw', 'Коготь', 6, [{ d: '1d6 + 3', t: 'slash' }]),
      melee('xorn-bite', 'Укус', 6, [{ d: '3d6 + 3', t: 'pierce' }]),
    ],
  },
  {
    id: 'galeb-duhr', n: 'Галеб дур', en: 'Galeb Duhr', book: 'mm', size: 'medium', type: 'elemental', align: 'n',
    ac: 16, acNote: 'природный доспех', hp: '9d8 + 45', hpAvg: 85, speed: { walk: 15 },
    ab: { str: 20, dex: 14, con: 20, int: 11, wis: 12, cha: 11 }, imm: ['poi'], cimm: ['exhaustion', 'paralyzed', 'petrified', 'poisoned'],
    senses: { darkvision: 60, tremorsense: 60, pp: 11 }, langs: ['terran'], cr: 6, xp: 2300,
    traits: [
      NONMAGIC('galeb-duhr-nonmagic'),
      { id: 'galeb-duhr-roll', n: 'Катится', note: 'скорость 15 футов, при качении 30, под гору 60' },
      { id: 'galeb-duhr-false', n: 'Ложный облик', note: 'пока не двигается, не отличить от обычного валуна' },
      { id: 'galeb-duhr-charge', prop: { charge: { a: ['galeb-duhr-slam'], dmg: [{ d: '2d6', t: 'blunt' }], save: { ab: 'str', dc: 16 }, cond: ['prone'] } }, n: 'Катящийся натиск', note: 'прокатился по прямой не меньше 20 футов и попал ударом в этот же ход: ещё 2к6 дробящего, а существо спасается Силой Сл 16 или падает ничком' },
    ],
    actions: [
      melee('galeb-duhr-slam', 'Удар', 8, [{ d: '2d6 + 5', t: 'blunt' }]),
      { id: 'galeb-duhr-boulders', n: 'Оживить валуны', cost: 'action', use: { n: 1, on: 'long' }, range: 60, note: 'раз в день оживляет до двух валунов в 60 футах: у них показатели галеб дура, но Интеллект и Харизма 1, не очаровать и не испугать, действия у них нет; живут, пока он держит концентрацию, до минуты' },
    ],
  },
  {
    id: 'invisible-stalker', n: 'Невидимый охотник', en: 'Invisible Stalker', book: 'mm', srd: true, size: 'medium', type: 'elemental', align: 'n',
    ac: 14, hp: '16d8 + 32', hpAvg: 104, speed: { walk: 50, fly: 50, hover: true },
    ab: { str: 16, dex: 19, con: 14, int: 10, wis: 15, cha: 11 }, skills: { perception: 8, stealth: 10 }, imm: ['poi'], cimm: ELEM_CIMM,
    senses: { darkvision: 60, pp: 18 }, langs: ['auran'], cr: 6, xp: 2300,
    traits: [
      NONMAGIC('invisible-stalker-nonmagic'),
      { id: 'invisible-stalker-common', n: 'Понимает Общий', note: 'понимает Общий, но не говорит' },
      { id: 'invisible-stalker-invisible', n: 'Невидимость', mods: [{ k: 'adv.attack' }, { k: 'dis.attacked' }], note: 'постоянно невидим: атакует с преимуществом, а по нему бьют с помехой, если враг его не видит' },
      { id: 'invisible-stalker-tracker', n: 'Безошибочный следопыт', note: 'призыватель назначает ему добычу; он знает направление и расстояние до неё, пока они в одном плане, и знает, где призыватель' },
    ],
    actions: [
      { id: 'invisible-stalker-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'invisible-stalker-slam', n: 2 }] },
      melee('invisible-stalker-slam', 'Удар', 6, [{ d: '2d6 + 3', t: 'blunt' }]),
    ],
  },

  // ——— Мирмидоны («Том врагов Морденкайнена»), ПО 7 ———
  {
    id: 'air-myrmidon', n: 'Воздушный мирмидон', en: 'Air Elemental Myrmidon', book: 'mtf', size: 'medium', type: 'elemental', align: 'n',
    ac: 18, acNote: 'латы', hp: '18d8 + 36', hpAvg: 117, speed: { walk: 30, fly: 30, hover: true },
    ab: { str: 18, dex: 14, con: 14, int: 9, wis: 10, cha: 10 }, res: ['elec', 'snd'], imm: ['poi'], cimm: MYR_CIMM,
    senses: { darkvision: 60, pp: 10 }, langs: ['auran'], cr: 7, xp: 2900,
    traits: [NONMAGIC('air-myrmidon-nonmagic'), MAGICWEAP('air-myrmidon-magic'), MYR_LANG],
    actions: [
      { id: 'air-myrmidon-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'air-myrmidon-flail', n: 3 }], note: 'три удара цепом' },
      melee('air-myrmidon-flail', 'Цеп', 7, [{ d: '1d8 + 4', t: 'blunt' }]),
      { id: 'air-myrmidon-strike', n: 'Удар молнии', cost: 'action', recharge: 6, atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '1d8 + 4', t: 'blunt' }, { d: '4d8', t: 'elec' }], save: { ab: 'con', dc: 13 }, cond: [{ id: 'stunned' }], note: 'одна атака цепом; при попадании ещё 4к8 электричества и спасбросок Телосложения Сл 13 или ошеломлён до конца следующего хода мирмидона' },
    ],
  },
  {
    id: 'earth-myrmidon', n: 'Земляной мирмидон', en: 'Earth Elemental Myrmidon', book: 'mtf', size: 'medium', type: 'elemental', align: 'n',
    ac: 18, acNote: 'латы', hp: '17d8 + 51', hpAvg: 127, speed: { walk: 30 },
    ab: { str: 18, dex: 10, con: 17, int: 8, wis: 10, cha: 10 }, imm: ['poi'], cimm: MYR_CIMM,
    senses: { darkvision: 60, pp: 10 }, langs: ['terran'], cr: 7, xp: 2900,
    traits: [NONMAGIC('earth-myrmidon-nonmagic'), MAGICWEAP('earth-myrmidon-magic'), MYR_LANG],
    actions: [
      { id: 'earth-myrmidon-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'earth-myrmidon-maul', n: 2 }], note: 'два удара молотом' },
      melee('earth-myrmidon-maul', 'Молот', 7, [{ d: '2d6 + 4', t: 'blunt' }]),
      { id: 'earth-myrmidon-strike', n: 'Громовой удар', cost: 'action', recharge: 6, atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '2d6 + 4', t: 'blunt' }, { d: '3d10', t: 'snd' }], save: { ab: 'str', dc: 14 }, cond: [{ id: 'prone' }], note: 'одна атака молотом; при попадании ещё 3к10 звука и спасбросок Силы Сл 14 или падает ничком' },
    ],
  },
  {
    id: 'fire-myrmidon', n: 'Огненный мирмидон', en: 'Fire Elemental Myrmidon', book: 'mtf', size: 'medium', type: 'elemental', align: 'n',
    ac: 18, acNote: 'латы', hp: '19d8 + 38', hpAvg: 123, speed: { walk: 40 },
    ab: { str: 13, dex: 18, con: 15, int: 9, wis: 10, cha: 10 }, imm: ['fire', 'poi'], cimm: MYR_CIMM,
    senses: { darkvision: 60, pp: 10 }, langs: ['ignan'], cr: 7, xp: 2900,
    traits: [
      NONMAGIC('fire-myrmidon-nonmagic'), MAGICWEAP('fire-myrmidon-magic'), MYR_LANG,
      { id: 'fire-myrmidon-light', n: 'Свечение', note: 'яркий свет 20 футов и тусклый ещё 20' },
      { id: 'fire-myrmidon-water', n: 'Боязнь воды', note: 'за каждые 5 футов пути по воде глубиной от фута получает 1к4 холода' },
    ],
    actions: [
      { id: 'fire-myrmidon-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'fire-myrmidon-scimitar', n: 3 }], note: 'три удара скимитаром' },
      melee('fire-myrmidon-scimitar', 'Скимитар', 7, [{ d: '1d6 + 4', t: 'slash' }]),
      { id: 'fire-myrmidon-strikes', n: 'Огненные удары', cost: 'action', recharge: 6, multi: [{ a: 'fire-myrmidon-scimitar-fire', n: 3 }], note: 'три удара скимитаром, каждый жжёт ещё на 1к10 огня' },
      after('fire-myrmidon-soaked', 'Идёт по воде', [{ d: '1d4', t: 'cold' }], 'урон самому мирмидону за каждые 5 футов пути по воде глубиной от фута; запишите его в «Хиты»'),
      melee('fire-myrmidon-scimitar-fire', 'Огненный удар', 7, [{ d: '1d6 + 4', t: 'slash' }, { d: '1d10', t: 'fire' }], { note: 'три таких удара за одно действие, потом перезарядка' }),
    ],
  },
  {
    id: 'water-myrmidon', n: 'Водяной мирмидон', en: 'Water Elemental Myrmidon', book: 'mtf', size: 'medium', type: 'elemental', align: 'n',
    ac: 18, acNote: 'латы', hp: '17d8 + 51', hpAvg: 127, speed: { walk: 40, swim: 40 },
    ab: { str: 18, dex: 14, con: 15, int: 8, wis: 10, cha: 10 }, res: ['acid'], imm: ['poi'], cimm: MYR_CIMM,
    senses: { darkvision: 60, pp: 10 }, langs: ['aquan'], cr: 7, xp: 2900,
    traits: [NONMAGIC('water-myrmidon-nonmagic'), MAGICWEAP('water-myrmidon-magic'), MYR_LANG],
    actions: [
      { id: 'water-myrmidon-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'water-myrmidon-trident', n: 3 }], note: 'три удара трезубцем' },
      melee('water-myrmidon-trident', 'Трезубец', 7, [{ d: '1d6 + 4', t: 'pierce' }], { note: 'или метание 20/60 футов; двумя руками в ближнем бою 1к8 + 4', onHit: [{ id: 'two', n: 'двумя руками', dmg: [{ d: '1d8 + 4', t: 'pierce' }] }] }),
      { id: 'water-myrmidon-strikes', n: 'Ледяные удары', cost: 'action', recharge: 6, multi: [{ a: 'water-myrmidon-trident-cold', n: 3 }], note: 'три удара трезубцем, каждый морозит ещё на 1к10 холода' },
      melee('water-myrmidon-trident-cold', 'Ледяной удар', 7, [{ d: '1d6 + 4', t: 'pierce' }, { d: '1d10', t: 'cold' }], { note: 'три таких удара за одно действие, потом перезарядка; двумя руками в ближнем бою 1к8 + 4; скорость цели меньше на 10 футов до конца следующего хода мирмидона', onHit: [{ id: 'two', n: 'двумя руками', dmg: [{ d: '1d8 + 4', t: 'pierce' }] }] }),
    ],
  },

  // ——— Небожители («Призыв небожителя») ———
  {
    id: 'couatl', n: 'Коатль', en: 'Couatl', book: 'mm', srd: true, size: 'medium', type: 'celestial', align: 'lg',
    ac: 19, acNote: 'природный доспех', hp: '13d8 + 39', hpAvg: 97, speed: { walk: 30, fly: 90 },
    ab: { str: 16, dex: 20, con: 17, int: 18, wis: 20, cha: 18 }, saves: { con: 5, wis: 7, cha: 6 }, res: ['rad'], imm: ['psy'],
    senses: { truesight: 120, pp: 15 }, langs: ['common', 'celestial'], cr: 4, xp: 1100,
    traits: [
      { id: 'couatl-nonmagic', prop: { nm: { imm: true } }, n: 'Неуязвимость к простому оружию', note: 'неуязвим к дробящему, колющему и рубящему урону от немагического оружия (говорит мастер)' },
      { id: 'couatl-lang', n: 'Языки и телепатия', note: 'понимает и говорит на всех языках; телепатия 120 футов' },
      MAGICWEAP('couatl-magic-weapons'),
      { id: 'couatl-mind', n: 'Защищённый разум', note: 'не поддаётся наблюдению заклинаниями и всему, что считывает эмоции, мысли или местонахождение' },
      ...INNATE.couatl.traits,
    ],
    actions: [
      { ...melee('couatl-bite', 'Укус', 8, [{ d: '1d6 + 5', t: 'pierce' }]), save: { ab: 'con', dc: 13 }, cond: [{ id: 'poisoned', dur: '24 h' }, { id: 'unconscious', dur: '24 h' }], note: 'и спасбросок Телосложения Сл 13: провал — отравлен на 24 часа и без сознания, пока яд не кончится (другое существо может растолкать действием)' },
      { ...melee('couatl-constrict', 'Удушение', 6, [{ d: '2d6 + 3', t: 'blunt' }], { reach: 10 }), cond: [{ id: 'grappled' }, { id: 'restrained' }], note: 'Средний или меньше схвачен (освободиться Сл 15), и пока схвачен, опутан; других коатль в это время не душит' },
      ...INNATE.couatl.actions,
      { id: 'couatl-shape', n: 'Смена облика', cost: 'action', note: 'магически принимает облик гуманоида или зверя с опасностью не выше своей (или возвращается); числа и умение говорить остаются, а КД, скорости, Сила, Ловкость и прочее — как у нового облика' },
    ],
    reactions: INNATE.couatl.reactions,
    bonus: INNATE.couatl.bonus,
  },
  {
    id: 'unicorn', n: 'Единорог', en: 'Unicorn', book: 'mm', srd: true, size: 'large', type: 'celestial', align: 'lg',
    ac: 12, hp: '9d10 + 18', hpAvg: 67, speed: { walk: 50 },
    ab: { str: 18, dex: 14, con: 15, int: 11, wis: 17, cha: 16 }, imm: ['poi'], cimm: ['charmed', 'paralyzed', 'poisoned'],
    senses: { darkvision: 60, pp: 13 }, langs: ['celestial', 'elvish', 'sylvan'], cr: 5, xp: 1800,
    traits: [
      { id: 'unicorn-telepathy', n: 'Телепатия 60 футов', note: 'мысленно говорит с существами в 60 футах' },
      { id: 'unicorn-charge', prop: { charge: { a: ['unicorn-horn'], dmg: [{ d: '2d8', t: 'pierce' }], save: { ab: 'str', dc: 15 }, cond: ['prone'] } }, n: 'Натиск', note: 'пробежал к цели не меньше 20 футов по прямой и попал рогом в этот же ход: ещё 2к8 колющего, а существо спасается Силой Сл 15 или падает ничком' },
      { id: 'unicorn-magic-res', prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' },
      MAGICWEAP('unicorn-magic-weapons'),
      ...INNATE.unicorn.traits,
      { id: 'unicorn-legendary', n: 'Легендарные действия', note: 'три очка на круг, тратит в конце чужого хода, по одному делу за раз: удар копытами (1), Мерцающий щит (2), Исцелить себя (3). Очки возвращаются в начале его хода' },
    ],
    legendary: {
      n: 3, pay: { 'unicorn-shield': 2, 'unicorn-heal-self': 3 },
      acts: [
        { id: 'unicorn-hooves-legend', n: 'Легендарный удар копытами', cost: 'auto', atk: 'melee-weapon', hit: 7, reach: 5, dmg: [{ d: '2d6 + 4', t: 'blunt' }], note: 'одно очко из трёх' },
        { id: 'unicorn-shield', n: 'Мерцающий щит', cost: 'auto', range: 60, note: 'два очка из трёх: +2 к КД себе или видимому существу в 60 футах до конца следующего хода единорога' },
        { id: 'unicorn-heal-self', n: 'Исцелить себя', cost: 'auto', heal: '2d8 + 2', note: 'все три очка: единорог восстанавливает 2к8 + 2 хитов; запишите их ему в «Хиты»' },
      ],
    },
    actions: [
      { id: 'unicorn-multi', n: 'Мультиатака', cost: 'action', multi: [{ a: 'unicorn-hooves', n: 1 }, { a: 'unicorn-horn', n: 1 }], note: 'копыта и рог' },
      melee('unicorn-hooves', 'Копыта', 7, [{ d: '2d6 + 4', t: 'blunt' }]),
      melee('unicorn-horn', 'Рог', 7, [{ d: '1d8 + 4', t: 'pierce' }]),
      { id: 'unicorn-heal', n: 'Исцеляющее касание', cost: 'action', use: { n: 3, on: 'long' }, range: 'touch', heal: '2d8 + 2', note: 'трижды в день: касается рогом другого существа, оно получает 2к8 + 2 хитов; снимает болезни и яды' },
      { id: 'unicorn-teleport', n: 'Телепорт', cost: 'action', use: { n: 1, on: 'long' }, note: 'раз в день переносит себя и до трёх согласных существ в 5 футах, видимых им, со снаряжением в знакомое место до мили' },
      ...INNATE.unicorn.actions,
    ],
  },
];
