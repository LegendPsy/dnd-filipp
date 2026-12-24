// Существа умений классов, которые живут на поле как призванные (проверка механик 2026-12-13, пункт 3):
// дрейк Наездника на дрейке (следопыт, «Сокровищница драконов Физбана», с. 15) и эхо Рыцаря эха (воин, «Справочник
// по Эксандрии», с. 183). Цифры сверены с английским оригиналом (зеркало 5etools: bestiary-ftd.json «Drake Companion»;
// текст подкласса Echo Knight). Тексты свои.
//
// Дрейк растёт с уровнем следопыта: три записи (3, 7, 15 уровень), умение призыва выбирает нужную формулой (summon.by[].on).
// Бонус мастерства (14 + БМ к КД, +3 + БМ к укусу, 1к6 + БМ урона, спасброски Ловкости и Мудрости) прибавляет
// призыв (summon.pb), поэтому здесь числа без него. Наполненные удары — ровно 1к6 (bare: без прибавок).
// Сущность выбирается при каждом призыве: от неё иммунитет дрейка, урон Наполненных ударов и укуса (с 7 уровня),
// и с 7 уровня то же сопротивление у хозяина, пока дрейк рядом (share).
//
// Эхо: КД 14 + БМ, 1 хит, иммунитет ко всем состояниям, спасброски как у вас (save.<х-ка>), проверок не делает.
// Не из SRD: решение Алексея «вносить все книги сразу, с пометкой книги».

/** Виды урона драконьей сущности. */
const ESSENCE = /** @type {const} */ (['acid', 'cold', 'fire', 'elec', 'poi']);
/** @type {Record<string, string>} */
const ESSENCE_N = { acid: 'Кислота', cold: 'Холод', fire: 'Огонь', elec: 'Электричество', poi: 'Яд' };

/**
 * Дрейк на уровне следопыта lv (3, 7 или 15).
 * @param {3|7|15} lv
 */
function drake(lv) {
  const ch = `drake-essence-${lv}`;
  const t = `$${ch}.t`;
  const size = lv >= 15 ? 'large' : lv >= 7 ? 'medium' : 'small';
  const bite = [{ d: '1d6', t: 'pierce' }];
  if (lv >= 7) bite.push({ d: lv >= 15 ? '2d6' : '1d6', t });
  return {
    id: lv === 3 ? 'drake-companion' : `drake-companion-${lv}`, n: 'Дрейк', en: 'Drake Companion', book: 'ftd',
    size, type: 'dragon', align: 'none',
    ac: 14, acNote: 'природный доспех', hp: '5 + 5 * lvl.ranger', hd: '(lvl.ranger)d10',
    speed: lv >= 7 ? { walk: 40, fly: 40 } : { walk: 40 },
    ab: { str: 16, dex: 12, con: 15, int: 8, wis: 14, cha: 8 },
    saves: { dex: 1, wis: 2 },
    imm: `$${ch}.imm`,
    senses: { darkvision: 60, pp: 12 }, langs: ['draconic'], cr: null, pb: 'pb',
    ...(lv >= 7 ? { mount: true, share: { res: t } } : {}),
    choose: [{
      id: ch, n: 'Драконья сущность',
      from: { opts: ESSENCE.map((k) => ({ id: `drake${lv}-${k}`, n: ESSENCE_N[k], data: { t: k, imm: [k] } })) },
    }],
    traits: [
      { id: `drake${lv}-essence`, n: 'Драконья сущность', note: 'вид урона выбирается при каждом призыве: от него иммунитет дрейка и урон его Наполненных ударов' },
      ...(lv >= 7 ? [{
        id: `drake${lv}-bond`, n: 'Единство клыков и чешуи',
        note: lv >= 15
          ? 'Большой; летает и с вами верхом; укус бьёт ещё 2к6 урона сущности; вы сопротивляетесь урону сущности, пока он рядом'
          : 'Средний; летает со скоростью ходьбы; может везти вас верхом, но тогда не летает; укус бьёт ещё 1к6 урона сущности; вы сопротивляетесь урону сущности, пока он рядом',
      }] : []),
    ],
    actions: [{ id: `drake${lv}-bite`, n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 3, reach: 5, dmg: bite }],
    reactions: [{
      id: `drake${lv}-infused`, n: 'Наполненные удары', cost: 'reaction', when: 'my-hit', bare: true, dmg: [{ d: '1d6', t }],
      note: 'другое существо в 30 футах от дрейка, которое он видит, попало оружием: цель получает ещё 1к6 урона сущности',
    }],
    note: 'понимает драконий; ходит сразу после вас; сам только уклоняется, другое действие — по вашему приказу бонусным действием',
  };
}

/** Все условия: эху ничего не бывает. */
const ALL_COND = ['blinded', 'charmed', 'deafened', 'exhaustion', 'frightened', 'grappled', 'incapacitated', 'invisible', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'stunned', 'unconscious'];

export const classKin = [
  // ——— Танцующий предмет (бард, Коллегия созидания; «Котёл Таши», с. 28): хиты от уровня барда, удар атакой его заклинаний ———
  {
    id: 'dancing-item', n: 'Танцующий предмет', en: 'Dancing Item', book: 'tce', size: 'large', type: 'construct', align: 'none',
    ac: 16, acNote: 'природный доспех', hp: '10 + 5 * lvl.bard', speed: { walk: 30, fly: 30, hover: true },
    ab: { str: 18, dex: 14, con: 16, int: 4, wis: 10, cha: 6 },
    imm: ['poi', 'psy'], cimm: ['charmed', 'exhaustion', 'poisoned', 'frightened'],
    senses: { darkvision: 60, pp: 10 }, cr: null, pb: 'pb', made: true,
    traits: [
      { id: 'dancing-item-form', n: 'Неизменная форма', note: 'неуязвим к заклинаниям и эффектам, которые изменили бы его форму' },
      { id: 'dancing-item-dance', n: 'Неудержимый танец', note: 'существо начинает ход в 10 футах от предмета: он может увеличить или уменьшить скорость ходьбы этого существа на 10 футов до конца хода (решаете вы); не работает, пока предмет недееспособен' },
    ],
    actions: [{ id: 'dancing-item-slam', n: 'Удар силы', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d10 + pb', t: 'force' }], note: 'по одной видимой цели; бонус атаки как у ваших заклинаний' }],
    note: 'понимает языки, на которых говорите вы; размер как у предмета, не больше Большого; на 0 хитов замирает',
  },
  drake(3), drake(7), drake(15),
  {
    id: 'echo', n: 'Эхо', en: 'Echo', book: 'egw', size: 'medium', type: 'construct', align: 'none', made: true,
    ac: '14 + pb', hp: '1', speed: { walk: 30 },
    ab: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    saves: { str: 'save.str', dex: 'save.dex', con: 'save.con', int: 'save.int', wis: 'save.wis', cha: 'save.cha' },
    cimm: ALL_COND, senses: { pp: 10 }, cr: null, noCheck: true,
    traits: [
      { id: 'echo-image', n: 'Ваша тень', note: 'полупрозрачный серый образ вас самих, вашего размера; занимает своё место' },
      { id: 'echo-saves', n: 'Спасброски как у вас', note: 'спасается с вашими бонусами; проверок не делает' },
      { id: 'echo-move', n: 'Движется по вашей воле', note: 'в ваш ход без действия сдвигается до 30 футов в любую сторону' },
      { id: 'echo-far', n: 'Привязано к вам', note: 'исчезает, если в конце вашего хода оно дальше 30 футов от вас; любой урон его уничтожает' },
      { id: 'echo-strike', n: 'Удар с места эха', note: 'атаки действием Атака можно делать с его места; бонусным действием поменяться с ним местами; провоцированная атака — с его места' },
    ],
    note: 'исчезает, когда вы его отпускаете, создаёте новое или становитесь недееспособны',
  },
];
