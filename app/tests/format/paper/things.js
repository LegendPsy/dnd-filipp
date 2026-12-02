// Бумажные правила: вещи (оружие, доспехи, снаряжение, инструменты, две волшебные вещи) и существа
// (волк, лютый волк, бурый медведь, дух дракона). Редакция 2014, сверено с dnd.su.

/**
 * @param {string} id @param {string} n @param {'simple'|'martial'} cat @param {'melee'|'ranged'} range
 * @param {string} d @param {string} t @param {string[]} props @param {string} cost @param {number} lb @param {any} [more]
 */
const W = (id, n, cat, range, d, t, props, cost, lb, more = {}) => ({
  id, n, book: 'phb', srd: true, cat: 'weapon', cost, lb, weapon: { cat, range, d, t, props, ...more },
});

export const items = [
  // оружие
  W('club', 'Дубинка', 'simple', 'melee', '1d4', 'blunt', ['light'], '1 sp', 2),
  W('dagger', 'Кинжал', 'simple', 'melee', '1d4', 'pierce', ['finesse', 'light', 'thrown'], '2 gp', 1, { rng: [20, 60] }),
  W('handaxe', 'Ручной топор', 'simple', 'melee', '1d6', 'slash', ['light', 'thrown'], '5 gp', 2, { rng: [20, 60] }),
  W('javelin', 'Метательное копьё', 'simple', 'melee', '1d6', 'pierce', ['thrown'], '5 sp', 2, { rng: [30, 120] }),
  W('mace', 'Булава', 'simple', 'melee', '1d6', 'blunt', [], '5 gp', 4),
  W('quarterstaff', 'Боевой посох', 'simple', 'melee', '1d6', 'blunt', ['versatile'], '2 sp', 4, { vers: '1d8' }),
  W('sickle', 'Серп', 'simple', 'melee', '1d4', 'slash', ['light'], '1 gp', 2),
  W('spear', 'Копьё', 'simple', 'melee', '1d6', 'pierce', ['thrown', 'versatile'], '1 gp', 3, { rng: [20, 60], vers: '1d8' }),
  W('light-crossbow', 'Арбалет, лёгкий', 'simple', 'ranged', '1d8', 'pierce', ['ammunition', 'loading', 'two-handed'], '25 gp', 5, { rng: [80, 320], ammo: 'bolt' }),
  W('dart', 'Дротик', 'simple', 'ranged', '1d4', 'pierce', ['finesse', 'thrown'], '5 cp', 0.25, { rng: [20, 60] }),
  W('shortbow', 'Короткий лук', 'simple', 'ranged', '1d6', 'pierce', ['ammunition', 'two-handed'], '25 gp', 2, { rng: [80, 320], ammo: 'arrow' }),
  W('sling', 'Праща', 'simple', 'ranged', '1d4', 'blunt', ['ammunition'], '1 sp', 0, { rng: [30, 120] }),
  W('longsword', 'Длинный меч', 'martial', 'melee', '1d8', 'slash', ['versatile'], '15 gp', 3, { vers: '1d10' }),
  W('scimitar', 'Скимитар', 'martial', 'melee', '1d6', 'slash', ['finesse', 'light'], '25 gp', 3),
  W('shortsword', 'Короткий меч', 'martial', 'melee', '1d6', 'pierce', ['finesse', 'light'], '10 gp', 2),
  W('longbow', 'Длинный лук', 'martial', 'ranged', '1d8', 'pierce', ['ammunition', 'heavy', 'two-handed'], '50 gp', 2, { rng: [150, 600], ammo: 'arrow' }),
  { id: 'arrow', n: 'Стрелы', book: 'phb', srd: true, cat: 'ammo', cost: '1 gp', lb: 1, qty: 20 },
  { id: 'bolt', n: 'Арбалетные болты', book: 'phb', srd: true, cat: 'ammo', cost: '1 gp', lb: 1.5, qty: 20 },

  // доспехи
  { id: 'leather-armor', n: 'Кожаный доспех', book: 'phb', srd: true, cat: 'armor', cost: '10 gp', lb: 10, armor: { cat: 'light', ac: 11, dex: true } },
  { id: 'chain-mail', n: 'Кольчуга', book: 'phb', srd: true, cat: 'armor', cost: '75 gp', lb: 55, armor: { cat: 'heavy', ac: 16, str: 13, stealth: 'dis', metal: true } },
  { id: 'shield', n: 'Щит', book: 'phb', srd: true, cat: 'shield', cost: '10 gp', lb: 6, armor: { cat: 'shield', ac: 2 } },

  // фокусировки и наборы
  { id: 'component-pouch', n: 'Мешочек с компонентами', book: 'phb', srd: true, cat: 'focus', cost: '25 gp', lb: 2, focus: 'pouch' },
  { id: 'crystal', n: 'Кристалл', book: 'phb', srd: true, cat: 'focus', cost: '10 gp', lb: 1, focus: 'arcane' },
  { id: 'yew-wand', n: 'Тисовая палочка', book: 'phb', srd: true, cat: 'focus', cost: '10 gp', lb: 1, focus: 'druid' },
  { id: 'dungeoneers-pack', n: 'Набор исследователя подземелий', book: 'phb', srd: true, cat: 'pack', cost: '12 gp', lb: 61.5 },
  { id: 'explorers-pack', n: 'Набор путешественника', book: 'phb', srd: true, cat: 'pack', cost: '10 gp', lb: 59 },

  // снаряжение
  { id: 'common-clothes', n: 'Обычная одежда', book: 'phb', srd: true, cat: 'gear', cost: '5 sp', lb: 3 },
  { id: 'fine-clothes', n: 'Отличная одежда', book: 'phb', srd: true, cat: 'gear', cost: '15 gp', lb: 6 },
  { id: 'pouch', n: 'Поясной кошель', book: 'phb', srd: true, cat: 'gear', cost: '5 sp', lb: 1 },
  { id: 'ink', n: 'Чернила (бутылочка)', book: 'phb', srd: true, cat: 'gear', cost: '10 gp', lb: 0 },
  { id: 'ink-pen', n: 'Писчее перо', book: 'phb', srd: true, cat: 'gear', cost: '2 cp', lb: 0 },
  { id: 'blanket', n: 'Одеяло', book: 'phb', srd: true, cat: 'gear', cost: '5 sp', lb: 3 },

  // инструменты
  { id: 'disguise-kit', n: 'Набор для грима', book: 'phb', srd: true, cat: 'tool', cost: '25 gp', lb: 3, kind: 'kit' },
  { id: 'forgery-kit', n: 'Набор для фальсификации', book: 'phb', srd: true, cat: 'tool', cost: '15 gp', lb: 5, kind: 'kit' },
  { id: 'herbalism-kit', n: 'Набор травника', book: 'phb', srd: true, cat: 'tool', cost: '5 gp', lb: 3, kind: 'kit' },
  { id: 'dice-set', n: 'Кости', book: 'phb', srd: true, cat: 'tool', cost: '1 sp', lb: 0, kind: 'gaming' },
  { id: 'playing-card-set', n: 'Карты', book: 'phb', srd: true, cat: 'tool', cost: '5 sp', lb: 0, kind: 'gaming' },
  { id: 'smiths-tools', n: 'Инструменты кузнеца', book: 'phb', srd: true, cat: 'tool', cost: '20 gp', lb: 8, kind: 'artisan' },
  { id: 'carpenters-tools', n: 'Инструменты плотника', book: 'phb', srd: true, cat: 'tool', cost: '8 gp', lb: 6, kind: 'artisan' },
  { id: 'vehicles-land', n: 'Наземный транспорт', book: 'phb', srd: true, cat: 'tool', kind: 'vehicle' },

  // волшебные вещи
  {
    id: 'ring-of-protection', n: 'Кольцо защиты', en: 'Ring of Protection', book: 'dmg', srd: true, cat: 'ring',
    magic: { rarity: 'rare', attune: true }, when: 'attuned', mods: [{ k: 'ac', v: 1 }, { k: 'save.all', v: 1 }],
  },
  {
    id: 'wand-of-magic-missiles', n: 'Палочка волшебных стрел', en: 'Wand of Magic Missiles', book: 'dmg', srd: true, cat: 'wand',
    magic: { rarity: 'uncommon', charges: { max: 7, back: '1d6 + 1', on: 'dawn' } }, when: 'held',
    acts: [{ id: 'wand-magic-missile', n: 'Волшебная стрела из палочки', cost: 'action', pay: [{ charges: 'n', min: 1, max: 3 }], spell: 'magic-missile', slot: 'n' }],
    note: 'потратил последний заряд — к20, на «1» палочка рассыпается',
  },
];

const KEEN = (/** @param {string} id @param {string} if_ */ (id, if_) => ({ id, n: 'Острые чувства', mods: [{ k: 'adv.skill-perception', if: if_ }] }));
const PACK = (/** @param {string} id */ (id) => ({ id, n: 'Тактика стаи', mods: [{ k: 'adv.attack', if: 'ally:near' }] }));

export const creatures = [
  {
    id: 'wolf', n: 'Волк', en: 'Wolf', book: 'mm', srd: true, size: 'medium', type: 'beast', align: 'none',
    ac: 13, acNote: 'природный доспех', hp: '2d8 + 2', hpAvg: 11, speed: { walk: 40 },
    ab: { str: 12, dex: 15, con: 12, int: 3, wis: 12, cha: 6 }, skills: { perception: 3, stealth: 4 },
    senses: { pp: 13 }, cr: 0.25, xp: 50,
    traits: [KEEN('wolf-keen', 'sense:hear|smell'), PACK('wolf-pack')],
    actions: [{ id: 'wolf-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 4, reach: 5, dmg: [{ d: '2d4 + 2', t: 'pierce' }], save: { ab: 'str', dc: 11 }, cond: [{ id: 'prone' }] }],
  },
  {
    id: 'dire-wolf', n: 'Лютый волк', en: 'Dire Wolf', book: 'mm', srd: true, size: 'large', type: 'beast', align: 'none',
    ac: 14, acNote: 'природный доспех', hp: '5d10 + 10', hpAvg: 37, speed: { walk: 50 },
    ab: { str: 17, dex: 15, con: 15, int: 3, wis: 12, cha: 7 }, skills: { perception: 3, stealth: 4 },
    senses: { pp: 13 }, cr: 1, xp: 200,
    traits: [KEEN('dire-wolf-keen', 'sense:hear|smell'), PACK('dire-wolf-pack')],
    actions: [{ id: 'dire-wolf-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '2d6 + 3', t: 'pierce' }], save: { ab: 'str', dc: 13 }, cond: [{ id: 'prone' }] }],
  },
  {
    id: 'brown-bear', n: 'Бурый медведь', en: 'Brown Bear', book: 'mm', srd: true, size: 'large', type: 'beast', align: 'none',
    ac: 11, acNote: 'природный доспех', hp: '4d10 + 12', hpAvg: 34, speed: { walk: 40, climb: 30 },
    ab: { str: 19, dex: 10, con: 16, int: 2, wis: 13, cha: 7 }, skills: { perception: 3 },
    senses: { pp: 13 }, cr: 1, xp: 200,
    traits: [KEEN('bear-keen', 'sense:smell')],
    actions: [
      { id: 'bear-multiattack', n: 'Мультиатака', cost: 'action', multi: [{ a: 'bear-bite', n: 1 }, { a: 'bear-claws', n: 1 }] },
      { id: 'bear-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '1d8 + 4', t: 'pierce' }] },
      { id: 'bear-claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 6, reach: 5, dmg: [{ d: '2d6 + 4', t: 'slash' }] },
    ],
  },
  {
    id: 'draconic-spirit', n: 'Дух дракона', en: 'Draconic Spirit', book: 'ftd', size: 'large', type: 'dragon', align: 'n',
    ac: '14 + slot', acNote: 'природный доспех', hp: '50 + 10 * (slot - 5)', hd: '(slot)d10', speed: { walk: 30, swim: 30, fly: 60 },
    ab: { str: 19, dex: 14, con: 17, int: 10, wis: 14, cha: 14 },
    res: '$spirit-family.res', cimm: ['charmed', 'frightened', 'poisoned'],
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
    traits: [{ id: 'shared-resistances', n: 'Общее сопротивление', note: 'призвавший получает выбранное сопротивление, пока заклинание активно (эффект заклинания)' }],
    actions: [
      { id: 'spirit-multiattack', n: 'Мультиатака', cost: 'action', multi: [{ a: 'spirit-rend', n: 'slot/2' }, { a: 'spirit-breath', n: 1 }] },
      { id: 'spirit-rend', n: 'Раздирание', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 10, dmg: [{ d: '1d6 + 4 + slot', t: 'pierce' }] },
      { id: 'spirit-breath', n: 'Оружие дыхания', cost: 'action', area: { shape: 'cone', size: 30 }, save: { ab: 'dex', dc: 'spell', half: true }, dmg: [{ d: '2d6', t: '$spirit-family.res' }] },
    ],
  },
];
