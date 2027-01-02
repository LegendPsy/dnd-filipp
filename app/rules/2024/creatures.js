// @ts-check
// Существа и создания заклинаний 2024 года. Они приходят только своим заклинанием (показателя опасности у них нет), сами на экран
// выбора не попадают, поэтому лежат в каждом наборе: решения «берём или нет» о них не бывает, решают о заклинании.
// Цифры считаются от призвавшего: slot — круг ячейки, spell.atk и spell.dc — его атака и Сл, pb — его бонус мастерства.
// Сверено с английским оригиналом (зеркало 5etools, bestiary-au.json); тексты свои.

/** Умения, общие для всех видов динозавра. */
const ROUGH = { id: 'dinosaur-tough', n: 'Крепкий', note: 'к спасброскам Силы и Телосложения прибавляет половину круга заклинания' };

/** Дух динозавра: общее тело, у каждого вида свой удар. @param {string} v @param {string} n @param {string} en @param {any} more */
const dinosaur = (v, n, en, more) => ({
  id: `dinosaur-spirit-${v}`, n: `Дух динозавра (${n})`, en: `Dinosaur Spirit (${en})`, book: 'au', size: 'huge', type: 'beast', align: 'n',
  ac: '11 + slot', hp: '60 + 10 * (slot - 6)', speed: { walk: 40 },
  ab: { str: 21, dex: 11, con: 15, int: 4, wis: 12, cha: 9 }, saves: { str: '5 + floor(slot / 2)', con: '2 + floor(slot / 2)' },
  senses: { pp: 11 }, cr: null, pb: 'pb', note: 'понимает языки, которые знаете вы',
  ...more,
});
/** Сколько ударов за ход: половина круга заклинания. @param {string} v @param {string} a */
const half = (v, a) => ({ id: `dinosaur-${v}-multi`, n: 'Мультиатака', cost: 'action', multi: [{ a, n: 'floor(slot / 2)' }], note: 'ударов столько, сколько половина круга заклинания, в любом сочетании' });
/** @param {string} v */
const slam = (v) => ({ id: `dinosaur-${v}-slam`, n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 10, dmg: [{ d: '1d10 + 5 + slot', t: 'blunt' }] });

export const creatures24 = [
  // ——— Волшебный меч (7 круг): летает дальше и бьёт сильнее прежнего ———
  {
    id: 'spectral-sword', n: 'Волшебный меч', en: 'Spectral Sword', book: 'phb', size: 'small', type: 'construct', align: 'none', ac: 10, hp: '1', speed: { fly: 30, hover: true },
    ab: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, senses: { pp: 10 }, cr: null, made: true, noHarm: true,
    actions: [{
      id: 'spectral-sword-strike', n: 'Удар мечом', cost: 'action', atk: 'melee-spell', hit: 'spell.atk', reach: 5, dmg: [{ d: '4d12 + spell.mod', t: 'force' }],
      note: 'бонусным действием в свой ход меч летит на 30 футов и снова бьёт цель в 5 футах от себя',
    }],
  },
  // ——— Призыв духа динозавра (6 круг) ———
  dinosaur('ankylosaur', 'анкилозавр', 'Ankylosaur', {
    ac: '13 + slot',
    traits: [{ id: 'dinosaur-siege', n: 'Осадное чудовище', note: 'урон предметам и постройкам вдвое больше' }, ROUGH],
    actions: [half('ankylosaur', 'dinosaur-ankylosaur-slam'), slam('ankylosaur')],
  }),
  dinosaur('triceratops', 'трицератопс', 'Triceratops', {
    traits: [{ ...ROUGH, id: 'dinosaur-tough-triceratops' }, {
      id: 'dinosaur-triceratops-charge', n: 'Разбег', prop: { charge: { a: ['dinosaur-triceratops-gore'], dmg: [{ d: '1d10', t: 'pierce' }], cond: ['prone'] } },
      note: 'прошёл прямо к цели не меньше 20 футов и попал рогами — ещё 1к10 колющего урона, и цель Огромного размера или меньше падает ничком',
    }],
    actions: [
      half('triceratops', 'dinosaur-triceratops-gore'),
      {
        id: 'dinosaur-triceratops-gore', n: 'Бодание', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d10 + 5 + slot', t: 'pierce' }],
      },
      slam('triceratops'),
    ],
  }),
  dinosaur('tyrannosaur', 'тираннозавр', 'Tyrannosaur', {
    traits: [{ ...ROUGH, id: 'dinosaur-tough-tyrannosaur' }],
    actions: [
      half('tyrannosaur', 'dinosaur-tyrannosaur-bite'),
      {
        id: 'dinosaur-tyrannosaur-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 10, dmg: [{ d: '2d10 + 5 + slot', t: 'pierce' }],
        note: 'цель Большого размера или меньше схвачена и опутана, пока держит хватка; вырваться — Сл ваших заклинаний',
      },
      slam('tyrannosaur'),
    ],
  }),
];
