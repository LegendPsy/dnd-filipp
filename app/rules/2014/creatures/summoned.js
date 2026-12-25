// Призванные духи и спутники классов (карта механик П3, волна 1): цифры считаются от призвавшего.
// slot — круг ячейки, spell.atk / spell.dc — атака и Сл заклинаний героя, pb — бонус мастерства, lvl.<класс>, mod.<х-ка>.
// Источники: «Котёл Таши» (духи заклинаний «Призыв …», стальной защитник, слуга-гомункул, магическая пушка,
// дух дикого огня), «Сокровищница драконов Физбана» (дух дракона). Сверено с английским оригиналом (зеркало 5etools,
// bestiary-tce.json, bestiary-ftd.json, class-artificer.json). Варианты духа (воздух, суша, вода …) — отдельные записи:
// у них разные хиты, скорости и умения, а выбирает их игрок при накладывании. Тексты свои.
// Не из SRD: решение Алексея «вносить все книги сразу, с пометкой книги» (продажа решается в конце).

/** Умения, которые повторяются. */
const PACK = (/** @type {string} */ id) => ({ id, n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }], note: 'преимущество на атаку, если рядом с целью стоит союзник, который может действовать' });
const FLYBY = (/** @type {string} */ id) => ({ id, n: 'Облёт', note: 'вылетая из досягаемости врага, не провоцирует атаку' });
const WATER = (/** @type {string} */ id) => ({ id, n: 'Подводное дыхание', note: 'дышит только под водой' });
const AMORPH = (/** @type {string} */ id) => ({ id, n: 'Аморфный', note: 'проходит через щель шириной в дюйм, не протискиваясь' });

/** Мультиатака духа «Котла Таши»: атак — половина круга заклинания, вниз. @param {string} id @param {string} a */
const HALF = (id, a) => ({ id, n: 'Мультиатака', cost: 'action', multi: [{ a, n: 'floor(slot / 2)' }], note: 'атак столько, сколько половина круга заклинания' });

// ——— Призыв духа зверя (2 круг) ———
/** @param {'air'|'land'|'water'} v */
function bestial(v) {
  const name = { air: 'воздух', land: 'земля', water: 'вода' }[v];
  return {
    id: `bestial-spirit-${v}`, n: `Дух зверя (${name})`, en: `Bestial Spirit (${v === 'air' ? 'Air' : v === 'land' ? 'Land' : 'Water'})`, book: 'tce',
    size: 'small', type: 'beast', align: 'none',
    ac: '11 + slot', acNote: 'природный доспех', hp: v === 'air' ? '20 + 5 * (slot - 2)' : '30 + 5 * (slot - 2)', hd: '(slot)d8',
    speed: v === 'air' ? { walk: 30, fly: 60 } : v === 'land' ? { walk: 30, climb: 30 } : { walk: 30, swim: 30 },
    ab: { str: 18, dex: 11, con: 16, int: 4, wis: 14, cha: 5 },
    senses: { darkvision: 60, pp: 12 }, cr: null, pb: 'pb',
    traits: v === 'air' ? [FLYBY(`bestial-${v}-flyby`)] : v === 'land' ? [PACK(`bestial-${v}-pack`)] : [WATER(`bestial-${v}-water`), PACK(`bestial-${v}-pack`)],
    actions: [
      HALF(`bestial-${v}-multi`, `bestial-${v}-maul`),
      { id: `bestial-${v}-maul`, n: 'Растерзание', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d8 + 4 + slot', t: 'pierce' }] },
    ],
    note: 'понимает языки, которые знаете вы',
  };
}

// ——— Призыв духа феи (3 круг) ———
/** @param {'fuming'|'mirthful'|'tricksy'} v */
function fey(v) {
  const name = { fuming: 'Сердитый', mirthful: 'Довольный', tricksy: 'Игривый' }[v];
  const step = {
    fuming: { note: 'телепорт до 30 футов в видимое свободное место, затем преимущество на следующую атаку до конца этого хода' },
    mirthful: { save: { ab: 'wis', dc: 'spell' }, cond: [{ id: 'charmed', dur: '1 min' }], note: 'телепорт до 30 футов, затем одно видимое существо в 10 футах спасается Мудростью или очаровано вами и духом на минуту (или пока не получит урон)' },
    tricksy: { note: 'телепорт до 30 футов, затем куб 5 футов рядом заполняется магической тьмой до конца следующего хода духа' },
  }[v];
  return {
    id: `fey-spirit-${v}`, n: `Дух феи (${name})`, en: `Fey Spirit (${v[0].toUpperCase() + v.slice(1)})`, book: 'tce',
    size: 'small', type: 'fey', align: 'none',
    ac: '12 + slot', acNote: 'природный доспех', hp: '30 + 10 * (slot - 3)', hd: '(slot)d6',
    speed: { walk: 40 },
    ab: { str: 13, dex: 16, con: 14, int: 14, wis: 11, cha: 16 },
    cimm: ['charmed'], senses: { darkvision: 60, pp: 10 }, langs: ['sylvan'], cr: null, pb: 'pb',
    actions: [
      HALF(`fey-${v}-multi`, `fey-${v}-sword`),
      { id: `fey-${v}-sword`, n: 'Короткий меч', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d6 + 3 + slot', t: 'pierce' }, { d: '1d6', t: 'force' }] },
    ],
    bonus: [{ id: `fey-${v}-step`, n: 'Шаг феи', cost: 'bonus', range: 30, ...step }],
    note: 'понимает языки, которые знаете вы',
  };
}

// ——— Призыв духа стихии (4 круг) ———
/** @param {'air'|'earth'|'fire'|'water'} v */
function elemental(v) {
  const name = { air: 'воздух', earth: 'земля', fire: 'огонь', water: 'вода' }[v];
  return {
    id: `elemental-spirit-${v}`, n: `Дух стихии (${name})`, en: `Elemental Spirit (${v[0].toUpperCase() + v.slice(1)})`, book: 'tce',
    size: 'medium', type: 'elemental', align: 'none',
    ac: '11 + slot', acNote: 'природный доспех', hp: '50 + 10 * (slot - 4)', hd: '(slot)d10',
    speed: { air: { walk: 40, fly: 40, hover: true }, earth: { walk: 40, burrow: 40 }, fire: { walk: 40 }, water: { walk: 40, swim: 40 } }[v],
    ab: { str: 18, dex: 15, con: 17, int: 4, wis: 10, cha: 16 },
    ...({ air: { res: ['elec', 'snd'] }, earth: { res: ['pierce', 'slash'] }, fire: {}, water: { res: ['acid'] } }[v]),
    imm: v === 'fire' ? ['fire', 'poi'] : ['poi'],
    cimm: ['exhaustion', 'paralyzed', 'petrified', 'poisoned', 'unconscious'],
    senses: { darkvision: 60, pp: 10 }, langs: ['primordial'], cr: null, pb: 'pb',
    traits: v === 'earth' ? [] : [AMORPH(`elemental-${v}-amorph`)],
    actions: [
      HALF(`elemental-${v}-multi`, `elemental-${v}-slam`),
      { id: `elemental-${v}-slam`, n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d10 + 4 + slot', t: v === 'fire' ? 'fire' : 'blunt' }] },
    ],
    note: 'понимает языки, которые знаете вы',
  };
}

/** Конструкты изобретателя (TCE): заговор «Починка», наложенный на них, возвращает 2к6 хитов. @param {string} id */
const mended = (id) => ({ id: `${id}-mended`, n: 'На него наложили «Починку»', cost: 'auto', heal: '2d6', note: 'заговор «Починка», 1 минута: возвращает хиты' });

export const summoned = [
  bestial('air'), bestial('land'), bestial('water'),
  fey('fuming'), fey('mirthful'), fey('tricksy'),
  elemental('air'), elemental('earth'), elemental('fire'), elemental('water'),

  // ——— Призыв духа дракона (5 круг, «Сокровищница драконов Физбана») ———
  {
    id: 'draconic-spirit', n: 'Дух дракона', en: 'Draconic Spirit', book: 'ftd', size: 'large', type: 'dragon', align: 'n',
    ac: '14 + slot', acNote: 'природный доспех', hp: '50 + 10 * (slot - 5)', hd: '(slot)d10', speed: { walk: 30, swim: 30, fly: 60 },
    ab: { str: 19, dex: 14, con: 17, int: 10, wis: 14, cha: 14 },
    // «Общее сопротивление»: выбранный вид урона — и хозяину, пока дух рядом
    res: '$spirit-family.res', share: { res: '$spirit-share' }, cimm: ['charmed', 'frightened', 'poisoned'],
    senses: { blindsight: 30, darkvision: 60, pp: 12 }, langs: ['draconic'], cr: null, pb: 'pb',
    choose: [
      {
        id: 'spirit-family', n: 'Семейство драконов',
        from: {
          opts: [
            { id: 'chromatic', n: 'Цветной', data: { res: ['acid', 'cold', 'fire', 'elec', 'poi'] } },
            { id: 'gem', n: 'Самоцветный', data: { res: ['force', 'necro', 'psy', 'rad', 'snd'] } },
            { id: 'metallic', n: 'Металлический', data: { res: ['acid', 'cold', 'fire', 'elec', 'poi'] } },
          ],
        },
      },
      { id: 'spirit-share', n: 'Общее сопротивление', from: { dmg: '$spirit-family.res' } },
    ],
    traits: [{ id: 'spirit-shared-res', n: 'Общее сопротивление', note: 'вы тоже сопротивляетесь выбранному виду урона, пока заклинание действует' }],
    actions: [
      { id: 'spirit-multiattack', n: 'Мультиатака', cost: 'action', multi: [{ a: 'spirit-rend', n: 'floor(slot / 2)' }, { a: 'spirit-breath', n: 1 }], note: 'раздираний столько, сколько половина круга, и дыхание' },
      { id: 'spirit-rend', n: 'Раздирание', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 10, dmg: [{ d: '1d6 + 4 + slot', t: 'pierce' }] },
      { id: 'spirit-breath', n: 'Оружие дыхания', cost: 'action', area: { shape: 'cone', size: 30 }, save: { ab: 'dex', dc: 'spell', half: true }, dmg: [{ d: '2d6', t: '$spirit-family.res' }], note: 'вид урона — любой из сопротивлений духа, на ваш выбор' },
    ],
    note: 'понимает языки, которые знаете вы',
  },

  // ——— Друид, Круг Дикого Огня: дух дикого огня ———
  {
    id: 'wildfire-spirit', n: 'Дух дикого огня', en: 'Wildfire Spirit', book: 'tce', size: 'small', type: 'elemental', align: 'none',
    ac: 13, acNote: 'природный доспех', hp: '5 + 5 * lvl.druid', speed: { walk: 30, fly: 30, hover: true },
    ab: { str: 10, dex: 14, con: 14, int: 13, wis: 15, cha: 11 },
    imm: ['fire'], cimm: ['charmed', 'frightened', 'grappled', 'prone', 'restrained'],
    senses: { darkvision: 60, pp: 12 }, cr: null, pb: 'pb',
    actions: [
      { id: 'wildfire-seed', n: 'Огненное семя', cost: 'action', atk: 'ranged-weapon', hit: 'spell.atk', range: 60, dmg: [{ d: '1d6 + pb', t: 'fire' }] },
      { id: 'wildfire-teleport', n: 'Огненный перенос', cost: 'action', save: { ab: 'dex', dc: 'spell' }, dmg: [{ d: '1d6 + pb', t: 'fire' }], note: 'дух и согласные существа в 5 футах переносятся до 15 футов; каждый в 5 футах от покинутого места спасается Ловкостью или получает урон огнём' },
    ],
    note: 'ходит сразу после вас; действует по вашему бонусному действию, иначе только Уклоняется; понимает ваши языки',
  },

  // ——— Изобретатель, Боевой кузнец: стальной защитник ———
  {
    id: 'steel-defender', n: 'Стальной защитник', en: 'Steel Defender', book: 'tce', size: 'medium', type: 'construct', align: 'none',
    ac: 'step(lvl.artificer, 3:15, 15:17)', acNote: 'природный доспех', hp: '2 + mod.int + 5 * lvl.artificer', hd: '(lvl.artificer)d8', speed: { walk: 40 },
    ab: { str: 14, dex: 12, con: 14, int: 4, wis: 10, cha: 6 },
    saves: { dex: '1 + pb', con: '2 + pb' }, skills: { athletics: '2 + pb', perception: '2 * pb' },
    imm: ['poi'], cimm: ['charmed', 'exhaustion', 'poisoned'],
    senses: { darkvision: 60, pp: '10 + 2 * pb' }, cr: null, pb: 'pb',
    traits: [{ id: 'defender-vigilant', n: 'Бдительный', note: 'его нельзя застать врасплох' }],
    actions: [
      { id: 'defender-rend', n: 'Раздирание силой', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d8 + pb', t: 'force' }] },
      { id: 'defender-repair', n: 'Починка', cost: 'action', heal: '2d8 + pb', use: { n: 3, on: 'long' }, note: 'восстанавливает хиты себе или конструкту либо предмету в 5 футах' },
      mended('defender'),
    ],
    reactions: [{ id: 'defender-deflect', n: 'Отражение атаки', cost: 'reaction', when: 'ally-attacked', note: 'помеха на бросок атаки существа в 5 футах, если атакуют не защитника; с 15 уровня изобретателя атакующий получает 1к4 + ваш Интеллект силовым полем (кнопка «Отражение атаки: ответный урон» среди ваших умений)' }],
    note: 'ходит сразу после вас; без вашего приказа бонусным действием только Уклоняется; понимает ваши языки. Погиб — оживить «Починкой» за 1 минуту или новый после продолжительного отдыха',
  },

  // ——— Изобретатель (вливание «Слуга-гомункул») ———
  {
    id: 'homunculus-servant', n: 'Слуга-гомункул', en: 'Homunculus Servant', book: 'tce', size: 'tiny', type: 'construct', align: 'none',
    ac: 13, acNote: 'природный доспех', hp: '1 + mod.int + lvl.artificer', hd: '(lvl.artificer)d4', speed: { walk: 20, fly: 30 },
    ab: { str: 4, dex: 15, con: 12, int: 10, wis: 10, cha: 7 },
    saves: { dex: '2 + pb' }, skills: { perception: '2 * pb', stealth: '2 + pb' },
    imm: ['poi'], cimm: ['exhaustion', 'poisoned'],
    senses: { darkvision: 60, pp: '10 + 2 * pb' }, cr: null, pb: 'pb',
    traits: [{ id: 'homunculus-evasion', n: 'Увёртливость', note: 'спасбросок Ловкости на половину урона: успех — без урона, провал — половина' }],
    actions: [{ id: 'homunculus-strike', n: 'Удар силой', cost: 'action', atk: 'ranged-weapon', hit: 'spell.atk', range: 30, dmg: [{ d: '1d4 + pb', t: 'force' }] }, mended('homunculus')],
    reactions: [{ id: 'homunculus-channel', n: 'Проводник магии', cost: 'reaction', when: 'cast', note: 'передаёт ваше заклинание с дальностью «касание», если он в 120 футах от вас' }],
    note: 'ходит сразу после вас; без вашего приказа бонусным действием только Уклоняется; понимает ваши языки',
  },

  // ——— Изобретатель, Артиллерист: мистическая пушка (выстрелы — умения героя «Пушка: …» бонусным действием) ———
  {
    id: 'eldritch-cannon', n: 'Мистическая пушка', en: 'Eldritch Cannon', book: 'tce', size: 'small', type: 'construct', align: 'none',
    ac: 18, acNote: 'предмет', hp: '5 * lvl.artificer', speed: { walk: 15 },
    ab: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    imm: ['poi', 'psy'], cimm: ['blinded', 'charmed', 'deafened', 'frightened', 'grappled', 'incapacitated', 'invisible', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'stunned', 'unconscious', 'exhaustion'],
    senses: { pp: 10 }, cr: null,
    // вид выбирают, когда ставят, и он не меняется; id вида = умение, которым такая пушка срабатывает (core/artificer.js)
    choose: [{ id: 'cannon-kind', n: 'Какую пушку поставить?', from: { opts: [{ id: 'cannon-flamethrower', n: 'Огнемёт' }, { id: 'cannon-force-ballista', n: 'Баллиста' }, { id: 'cannon-protector', n: 'Защитник' }] }, count: 1 }],
    actions: [mended('cannon')],
    note: 'предмет без характеристик (в записи по 10 условно), Маленький или Крошечный; вид выбирают, когда ставят; стреляет вашими умениями «Пушка: …» бонусным действием; держится час или до 0 хитов',
  },
];
