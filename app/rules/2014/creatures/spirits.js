// Призванные духи «Котла Таши», волна 2 (карта механик П3): нежить (3 круг), тень (3), аберрация (4), конструкт (4),
// небожитель (5), исчадие (6). Цифры считаются от ячейки: slot — круг ячейки, spell.atk / spell.dc — атака и Сл заклинаний
// героя. Вариант духа (Призрачный, Яростный, Глина, …) — отдельная запись: у вариантов разные хиты, скорости и умения, а
// выбирает игрок при накладывании (заклинание перечисляет id в summon.creature). Сверено с английским оригиналом
// (зеркало 5etools, bestiary-tce.json). Тексты свои. Не из SRD: решение Алексея «вносить все книги сразу, с пометкой книги».
// Нейтральные имена (память brand-names): многоглазый парящий ужас вместо бехолдера, хаотичный прыгун вместо слаада.

/** Мультиатака духа: атак — половина круга ячейки, вниз. @param {string} id @param {string} a */
const HALF = (id, a) => ({ id, n: 'Мультиатака', cost: 'action', multi: [{ a, n: 'floor(slot / 2)' }], note: 'атак столько, сколько половина круга заклинания' });
/** Урон бестелесному, выброшенному из предмета. @param {string} id */
const STUCK = (id) => ({ id: `${id}-stuck`, n: 'Выброшен из предмета', cost: 'free', dmg: [{ d: '1d10', t: 'force' }], note: 'урон самому духу за каждые 5 футов пути до свободного места: нажмите столько раз и запишите в «Хиты»' });
const NOTE = 'понимает языки, которые знаете вы; ходит сразу после вас, действует по вашему приказу, иначе только Уклоняется';

// ——— Призыв духа нежити (3 круг) ———
/** @param {'ghostly'|'putrid'|'skeletal'} v */
function undead(v) {
  const name = { ghostly: 'Призрачный', putrid: 'Гнилой', skeletal: 'Скелетный' }[v];
  const id = `undead-spirit-${v}`;
  /** @type {any[]} */
  const traits = v === 'ghostly'
    ? [{ id: `${id}-passage`, n: 'Сквозь живое и вещи', note: 'проходит через существ и предметы, как через трудную местность; закончив ход внутри предмета, выбрасывается в ближайшее свободное место и получает 1к10 урона силовым полем за каждые 5 футов пути' }]
    : v === 'putrid'
      ? [{ id: `${id}-aura`, n: 'Гнилостная аура', note: 'любой, кроме вас, начавший ход в 5 футах от духа, спасается Телосложением (Сл ваших заклинаний) или отравлен до начала своего следующего хода' }]
      : [];
  /** @type {any} */
  const atk = v === 'ghostly'
    ? { id: `${id}-touch`, n: 'Касание смерти', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, save: { ab: 'wis', dc: 'spell' }, cond: [{ id: 'frightened' }], dmg: [{ d: '1d8 + 3 + slot', t: 'necro' }], note: 'и спасбросок Мудрости: провал — цель испугана духом до конца своего следующего хода' }
    : v === 'putrid'
      ? { id: `${id}-claw`, n: 'Гниющий коготь', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d6 + 3 + slot', t: 'slash' }], save: { ab: 'con', dc: 'spell' }, cond: [{ id: 'paralyzed' }], note: 'спасбросок Телосложения — только если цель отравлена: провал — парализована до конца своего следующего хода' }
      : { id: `${id}-bolt`, n: 'Могильная стрела', cost: 'action', atk: 'ranged-spell', hit: 'spell.atk', range: 150, dmg: [{ d: '2d4 + 3 + slot', t: 'necro' }] };
  return {
    id, n: `Дух нежити (${name})`, en: `Undead Spirit (${v[0].toUpperCase() + v.slice(1)})`, book: 'tce', size: 'medium', type: 'undead', align: 'none',
    ac: '11 + slot', acNote: 'природный доспех', hp: `${v === 'skeletal' ? 20 : 30} + 10 * (slot - 3)`, hd: '(slot)d8',
    speed: v === 'ghostly' ? { walk: 30, fly: 40, hover: true } : { walk: 30 },
    ab: { str: 12, dex: 16, con: 15, int: 4, wis: 10, cha: 9 }, imm: ['necro', 'poi'], cimm: ['exhaustion', 'frightened', 'paralyzed', 'poisoned'],
    senses: { darkvision: 60, pp: 10 }, cr: null, pb: 'pb',
    ...(traits.length ? { traits } : {}),
    actions: [HALF(`${id}-multi`, atk.id), atk, ...(v === 'ghostly' ? [STUCK(id)] : [])],
    note: NOTE,
  };
}

// ——— Дух смерти (4 круг, «Книга многих вещей», стр. 50): дух жнеца ———
/** @type {any} */
const REAPER = {
  id: 'reaper-spirit', n: 'Дух жнеца', en: 'Reaper Spirit', book: 'bmt', size: 'medium', type: 'undead', align: 'n',
  ac: '11 + slot', acNote: 'природный доспех', hp: '40 + 10 * (slot - 4)', hd: '(slot)d8', speed: { walk: 30, fly: 30, hover: true },
  ab: { str: 16, dex: 16, con: 16, int: 16, wis: 16, cha: 16 }, imm: ['necro', 'poi'], cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'poisoned'],
  senses: { darkvision: 60, pp: 13 }, cr: null, pb: 'pb',
  traits: [{ id: 'reaper-spirit-hunt', n: 'Охота жнеца', mods: [{ k: 'adv.attack' }], note: 'косой бьёт только преследуемого и всегда с преимуществом' }, { id: 'reaper-spirit-passage', n: 'Бестелесное движение', note: 'проходит через существ и предметы, как через трудную местность; закончив ход внутри предмета, выбрасывается в ближайшее свободное место и получает 1к10 урона силовым полем за каждые 5 футов пути' }],
  actions: [
    HALF('reaper-spirit-multi', 'reaper-spirit-scythe'),
    { id: 'reaper-spirit-scythe', n: 'Коса жнеца', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d8 + 3 + slot', t: 'necro' }], note: 'только по тому, кого дух преследует; атака с преимуществом' },
    STUCK('reaper-spirit'),
  ],
  bonus: [
    { id: 'reaper-spirit-haunt', n: 'Преследование', cost: 'bonus', range: 10, save: { ab: 'wis', dc: 'spell' }, cond: [{ id: 'frightened' }], note: 'видимая цель в 10 футах от духа; вы оба знаете, где она, пока она на том же плане; начала ход в 10 футах от духа — спасается или испугана до начала своего следующего хода; длится до смерти цели, ухода духа или нового преследования' },
  ],
  note: NOTE,
};

// ——— Призыв теневого духа (3 круг) ———
/** @param {'fury'|'despair'|'fear'} v */
function shadow(v) {
  const name = { fury: 'Ярость', despair: 'Отчаяние', fear: 'Страх' }[v];
  const id = `shadow-spirit-${v}`;
  /** @type {any} */
  const out = {
    id, n: `Дух тени (${name})`, en: `Shadow Spirit (${v[0].toUpperCase() + v.slice(1)})`, book: 'tce', size: 'medium', type: 'monstrosity', align: 'none',
    ac: '11 + slot', acNote: 'природный доспех', hp: '35 + 15 * (slot - 3)', hd: '(slot)d8', speed: { walk: 40 },
    ab: { str: 13, dex: 16, con: 15, int: 4, wis: 10, cha: 16 }, res: ['necro'], cimm: ['frightened'],
    senses: { darkvision: 120, pp: 10 }, cr: null, pb: 'pb',
    actions: [
      HALF(`${id}-multi`, `${id}-rend`),
      { id: `${id}-rend`, n: 'Ледяное раздирание', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d12 + 3 + slot', t: 'cold' }] },
      { id: `${id}-scream`, n: 'Жуткий крик', cost: 'action', use: { n: 1, on: 'long' }, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis', dc: 'spell' }, cond: [{ id: 'frightened', dur: '1 min' }], note: 'каждый в 30 футах спасается Мудростью (Сл ваших заклинаний) или испуган на минуту; в конце каждого своего хода испуганный повторяет спасбросок' },
    ],
    note: NOTE,
  };
  if (v === 'fury') out.traits = [{ id: `${id}-frenzy`, n: 'Бешенство от страха', mods: [{ k: 'adv.attack', if: 'target:frightened' }], note: 'преимущество на атаки по испуганным существам' }];
  if (v === 'despair') out.traits = [{ id: `${id}-sorrow`, n: 'Бремя скорби', note: 'любое существо, кроме вас, начавшее ход в 5 футах от духа, теряет 20 футов скорости до начала своего следующего хода' }];
  if (v === 'fear') out.bonus = [{ id: `${id}-stealth`, n: 'Теневая скрытность', cost: 'bonus', note: 'в тусклом свете или темноте дух Прячется' }];
  return out;
}

// ——— Призыв духа аберрации (4 круг) ———
/** @param {'eyes'|'leaper'|'starborn'} v */
function aberrant(v) {
  const name = { eyes: 'многоглазый парящий ужас', leaper: 'хаотичный прыгун', starborn: 'звёздное порождение' }[v];
  const id = `aberrant-spirit-${v}`;
  const atk = {
    eyes: { id: `${id}-ray`, n: 'Луч глаза', cost: 'action', atk: 'ranged-spell', hit: 'spell.atk', range: 150, dmg: [{ d: '1d8 + 3 + slot', t: 'psy' }] },
    leaper: { id: `${id}-claws`, n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d10 + 3 + slot', t: 'slash' }], note: 'пока не начался следующий ход духа, пострадавшее существо не восстанавливает хиты' },
    starborn: { id: `${id}-slam`, n: 'Психический удар', cost: 'action', atk: 'melee-spell', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d8 + 3 + slot', t: 'psy' }] },
  }[v];
  /** @type {any} */
  const out = {
    id, n: `Дух аберрации (${name})`, en: `Aberrant Spirit (${{ eyes: 'Beholderkin', leaper: 'Slaad', starborn: 'Star Spawn' }[v]})`, book: 'tce', size: 'medium', type: 'aberration', align: 'none',
    ac: '11 + slot', acNote: 'природный доспех', hp: '40 + 10 * (slot - 4)', hd: '(slot)d8', speed: v === 'eyes' ? { walk: 30, fly: 30, hover: true } : { walk: 30 },
    ab: { str: 16, dex: 10, con: 15, int: 16, wis: 10, cha: 6 }, imm: ['psy'],
    senses: { darkvision: 60, pp: 10 }, langs: ['deep'], cr: null, pb: 'pb',
    actions: [HALF(`${id}-multi`, atk.id), atk],
    note: NOTE,
  };
  if (v === 'leaper') out.traits = [{ id: `${id}-regen`, n: 'Исцеление', note: 'в начале своего хода, имея хоть один хит, восстанавливает 5 хитов' }], out.actions.push({ id: `${id}-mend`, n: 'Исцеление', cost: 'free', heal: '5', note: 'в начале его хода, если у него есть хоть один хит; запишите ему в «Хиты»' });
  if (v === 'starborn') out.traits = [{ id: `${id}-whisper`, n: 'Шепчущая аура', note: 'в начале каждого хода духа, пока он дееспособен, каждое существо в 5 футах спасается Мудростью (Сл ваших заклинаний) или получает 2к6 психической энергии' }], out.actions.push({ id: `${id}-whispers`, n: 'Шёпот', cost: 'auto', save: { ab: 'wis', dc: 'spell' }, dmg: [{ d: '2d6', t: 'psy' }], note: 'в начале каждого хода духа: каждое существо в 5 футах от него' });
  return out;
}

// ——— Призыв духа конструкта (4 круг) ———
/** @param {'clay'|'metal'|'stone'} v */
function construct(v) {
  const name = { clay: 'глина', metal: 'металл', stone: 'камень' }[v];
  const id = `construct-spirit-${v}`;
  /** @type {any} */
  const out = {
    id, n: `Дух конструкта (${name})`, en: `Construct Spirit (${v[0].toUpperCase() + v.slice(1)})`, book: 'tce', size: 'medium', type: 'construct', align: 'none',
    ac: '13 + slot', acNote: 'природный доспех', hp: '40 + 15 * (slot - 4)', hd: '(slot)d8', speed: { walk: 30 },
    ab: { str: 18, dex: 10, con: 18, int: 14, wis: 11, cha: 5 }, res: ['poi'], cimm: ['charmed', 'exhaustion', 'frightened', 'incapacitated', 'paralyzed', 'petrified', 'poisoned'],
    senses: { darkvision: 60, pp: 10 }, cr: null, pb: 'pb',
    actions: [
      HALF(`${id}-multi`, `${id}-slam`),
      { id: `${id}-slam`, n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d8 + 4 + slot', t: 'blunt' }] },
    ],
    note: NOTE,
  };
  if (v === 'clay') out.reactions = [{ id: `${id}-lashing`, n: 'Неистовая тряска', cost: 'reaction', when: 'damage', note: 'получив урон, бьёт «Ударом» случайное существо в 5 футах; если рядом никого нет, проходит до половины скорости к видимому врагу без провоцирования' }];
  if (v === 'metal') out.traits = [{ id: `${id}-heat`, prop: { heat: { d: '1d10', t: 'fire' } }, n: 'Раскалённое тело', note: 'тот, кто коснулся духа или попал по нему ближним ударом из 5 футов, получает 1к10 огня' }], out.actions.push({ id: `${id}-burn`, n: 'Коснулись духа', cost: 'free', dmg: [{ d: '1d10', t: 'fire' }], note: 'существо коснулось духа или попало по нему ближним ударом из 5 футов' });
  if (v === 'stone') out.traits = [{ id: `${id}-lethargy`, n: 'Каменная вялость', note: 'когда видимое духу существо начинает ход в 10 футах, дух может заставить его спастись Мудростью (Сл ваших заклинаний): провал — реакции недоступны, скорость вдвое меньше до начала его следующего хода' }];
  return out;
}

// ——— Призыв духа небожителя (5 круг) ———
/** @param {'avenger'|'defender'} v */
function celestial(v) {
  const name = { avenger: 'Мститель', defender: 'Защитник' }[v];
  const id = `celestial-spirit-${v}`;
  const atk = v === 'avenger'
    ? { id: `${id}-bow`, n: 'Лук света', cost: 'action', atk: 'ranged-weapon', hit: 'spell.atk', range: 150, dmg: [{ d: '2d6 + 2 + slot', t: 'rad' }], note: 'дальность 150/600 футов' }
    : { id: `${id}-mace`, n: 'Булава света', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d10 + 3 + slot', t: 'rad' }], thp: '1d10', note: 'и 1к10 временных хитов существу на выбор духа: им самим или другим видимым в 10 футах от цели' };
  return {
    id, n: `Дух небожителя (${name})`, en: `Celestial Spirit (${v[0].toUpperCase() + v.slice(1)})`, book: 'tce', size: 'large', type: 'celestial', align: 'none',
    ac: v === 'defender' ? '13 + slot' : '11 + slot', acNote: 'природный доспех', hp: '40 + 10 * (slot - 5)', hd: '(slot)d10', speed: { walk: 30, fly: 40 },
    ab: { str: 16, dex: 14, con: 16, int: 10, wis: 14, cha: 16 }, res: ['rad'], cimm: ['charmed', 'frightened'],
    senses: { darkvision: 60, pp: 12 }, langs: ['celestial'], cr: null, pb: 'pb',
    actions: [
      HALF(`${id}-multi`, atk.id), atk,
      { id: `${id}-heal`, n: 'Исцеляющее касание', cost: 'action', heal: '2d8 + slot', use: { n: 1, on: 'long' }, note: 'касается другого существа' },
    ],
    note: NOTE,
  };
}

// ——— Призыв духа исчадия (6 круг) ———
/** @param {'demon'|'devil'|'yugoloth'} v */
function fiend(v) {
  const name = { demon: 'Демон', devil: 'Дьявол', yugoloth: 'Юголот' }[v];
  const id = `fiendish-spirit-${v}`;
  const atk = {
    demon: { id: `${id}-bite`, n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d12 + 3 + slot', t: 'necro' }] },
    devil: { id: `${id}-flame`, n: 'Метание пламени', cost: 'action', atk: 'ranged-spell', hit: 'spell.atk', range: 150, dmg: [{ d: '2d6 + 3 + slot', t: 'fire' }], note: 'если цель — горючий предмет, который не несут и не носят, он загорается' },
    yugoloth: { id: `${id}-claws`, n: 'Когти', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d8 + 3 + slot', t: 'slash' }], note: 'сразу после атаки, попал он или промахнулся, может телепортироваться до 30 футов в видимое свободное место' },
  }[v];
  /** @type {any[]} */
  const traits = [{ id: `${id}-magic-res`, prop: { magicRes: true }, n: 'Сопротивление магии', note: 'преимущество на спасброски против заклинаний и других магических эффектов' }];
  if (v === 'demon') traits.push({ id: `${id}-throes`, prop: { burst: { save: { ab: 'dex', dc: 'spell', half: true }, dmg: [{ d: '2d10 + slot', t: 'fire' }], near: 10 } }, n: 'Предсмертные корчи', note: 'упав до 0 хитов или с концом заклинания, взрывается: каждый в 10 футах спасается Ловкостью (Сл ваших заклинаний), провал — 2к10 + круг ячейки огня, успех — половина' });
  if (v === 'devil') traits.push({ id: `${id}-sight`, n: 'Взгляд дьявола', note: 'магическая тьма не мешает его тёмному зрению' });
  return {
    id, n: `Дух исчадия (${name})`, en: `Fiendish Spirit (${v[0].toUpperCase() + v.slice(1)})`, book: 'tce', size: 'large', type: 'fiend', align: 'none',
    ac: '12 + slot', acNote: 'природный доспех', hp: `${{ demon: 50, devil: 40, yugoloth: 60 }[v]} + 15 * (slot - 6)`, hd: '(slot)d10',
    speed: v === 'demon' ? { walk: 40, climb: 40 } : v === 'devil' ? { walk: 40, fly: 60 } : { walk: 40 },
    ab: { str: 13, dex: 16, con: 15, int: 10, wis: 10, cha: 16 }, res: ['fire'], imm: ['poi'], cimm: ['poisoned'],
    senses: { darkvision: 60, pp: 10 }, langs: ['abyssal', 'infernal'], cr: null, pb: 'pb',
    traits,
    actions: [HALF(`${id}-multi`, atk.id), atk],
    note: `${NOTE}; общается телепатией на 60 футов`,
  };
}

export const spirits = [
  REAPER, undead('ghostly'), undead('putrid'), undead('skeletal'),
  shadow('fury'), shadow('despair'), shadow('fear'),
  aberrant('eyes'), aberrant('leaper'), aberrant('starborn'),
  construct('clay'), construct('metal'), construct('stone'),
  celestial('avenger'), celestial('defender'),
  fiend('demon'), fiend('devil'), fiend('yugoloth'),
];
