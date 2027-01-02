// Приёмы Мастера боевых искусств (группа «maneuver»). Редакция 2014: 16 из «Книги игрока» (стр. 74) и 7 из «Котла Таши»
// (стр. 42, «Варианты приёмов»: необязательные, нужно house.opt.tce). Внесено заново из правил (этап F, воин).
// Сверка: английский оригинал книг (зеркало 5etools, optionalfeatures, featureType MV:B). Русские названия — по dnd.su
// (класс воина), сверить, когда будет доступна страница.
//
// Кость превосходства тратится из любого запаса героя: Мастер боевых искусств (к8 → к10 → к12), боевой стиль
// «Превосходящая техника» (к6), черта «Воинский адепт» (к6). Кость — переменная die того запаса, которым заплатили.
// На одну атаку — один приём (hitOne). Сл спасброска приёма у всех трёх источников одна:
// 8 + бонус мастерства + модификатор Силы или Ловкости (на выбор, берём больший).

/** Запасы костей превосходства: из какого платить, решает игрок (opts.pool). */
export const SUP_POOLS = ['superiority-dice', 'superior-technique-die', 'martial-adept-die'];

const PAY = [{ res: SUP_POOLS }];
const DIE = '1d(die)';
const DC = '8 + pb + max(mod.str, mod.dex)';
/** Прибавить кость к урону оружия этой атаки. */
const DMG = [{ d: DIE, t: 'weapon' }];

/** Приём к проверке навыка: кость предлагает само окно этого броска (kinds) или окно приёма (check). */
const CHECK = { when: 'check', hook: 'add-to-roll', roll: DIE };
const FACE = ['intimidation', 'performance', 'persuasion'];
const WITS = ['investigation', 'history', 'insight'];

/**
 * @param {string} id @param {string} n @param {string} en @param {any} act @param {{book?: string, page?: number}} [more]
 */
const man = (id, n, en, act, more = {}) => {
  const { book = 'phb', page = 74 } = more;
  return {
    id, n, en, book, page, grp: 'maneuver', ...(book === 'tce' ? { opt: 'tce' } : {}),
    // приём к атаке или приём, который сам её и даёт (Ответный удар): на одну атаку один
    acts: [{ id: `man-${id}`, n, spot: 'bar', pay: PAY, ...act, ...(act.when === 'my-hit' || act.ride || act.grant || (act.hook === 'add-to-roll' && !act.check) ? { hitOne: 'maneuver' } : {}) }],
  };
};

/** @type {any[]} */
export const maneuvers = [
  // «Книга игрока»
  man('commanders-strike', 'Командирский удар', "Commander's Strike", {
    cost: 'bonus', instead: 'attack', if: 'turn:own', roll: DIE,
    note: 'вместо одной своей атаки действием Атака; союзник, который видит или слышит, реакцией атакует оружием и прибавляет кость к урону',
  }),
  man('disarming-attack', 'Обезоруживающая атака', 'Disarming Attack', {
    cost: 'free', if: 'atk:weapon', when: 'my-hit', dmg: DMG, save: { ab: 'str', dc: DC, full: true }, note: 'провал — цель роняет предмет, который вы назовёте, себе под ноги',
  }),
  man('distracting-strike', 'Отвлекающий удар', 'Distracting Strike', {
    cost: 'free', if: 'atk:weapon', when: 'my-hit', dmg: DMG, note: 'следующая атака по цели не от вас до начала вашего хода — с преимуществом',
  }),
  man('evasive-footwork', 'Уклоняющаяся работа ног', 'Evasive Footwork', {
    cost: 'free', when: 'move', roll: DIE, eff: { id: 'evasive-footwork', dur: 'special', end: 'turn-end', keep: true, mods: [{ k: 'ac', v: 'n' }] }, note: 'выпавшее прибавляется к КД, пока вы не остановитесь',
  }),
  man('feinting-attack', 'Финт', 'Feinting Attack', {
    cost: 'bonus', ride: true, dmg: DMG, eff: { id: 'feinting-attack', dur: '1 round', end: ['attack', 'turn-end'], mods: [{ k: 'adv.attack' }] }, note: 'цель в 5 футах; следующая атака по ней в этот ход с преимуществом; кость к урону, если попали',
  }),
  man('goading-attack', 'Провоцирующая атака', 'Goading Attack', {
    cost: 'free', if: 'atk:weapon', when: 'my-hit', dmg: DMG, save: { ab: 'wis', dc: DC, full: true }, note: 'провал — до конца вашего следующего хода цель атакует других с помехой',
  }),
  man('lunging-attack', 'Атака с выпадом', 'Lunging Attack', {
    cost: 'free', if: 'atk:melee & atk:weapon & turn:own', when: 'attack', ride: true, dmg: DMG, eff: { id: 'lunging-attack', dur: '1 round', end: ['attack', 'turn-end'], mods: [{ k: 'reach', v: 5 }] }, note: 'досягаемость этой рукопашной атаки больше на 5 футов; кость к урону, если попали',
  }),
  man('maneuvering-attack', 'Манёвренная атака', 'Maneuvering Attack', {
    cost: 'free', if: 'atk:weapon', when: 'my-hit', dmg: DMG, note: 'союзник, который видит или слышит, реакцией проходит до половины скорости, не вызывая атак цели',
  }),
  man('menacing-attack', 'Угрожающая атака', 'Menacing Attack', {
    cost: 'free', if: 'atk:weapon', when: 'my-hit', dmg: DMG, save: { ab: 'wis', dc: DC, full: true }, cond: [{ id: 'frightened' }],
    note: 'провал — цель напугана вами до конца вашего следующего хода',
  }),
  man('parry', 'Парирование', 'Parry', {
    cost: 'reaction', when: 'hit-melee', roll: `${DIE} + mod.dex`, less: 'roll', note: 'урон от этой рукопашной атаки меньше на выпавшее',
  }),
  man('precision-attack', 'Точная атака', 'Precision Attack', {
    cost: 'free', if: 'atk:weapon', when: ['attack', 'miss'], roll: DIE, hook: 'add-to-roll', note: 'до или после броска атаки оружием, пока не ясен итог',
  }),
  man('pushing-attack', 'Толкающая атака', 'Pushing Attack', {
    cost: 'free', if: 'atk:weapon', when: 'my-hit', dmg: DMG, save: { ab: 'str', dc: DC, full: true }, note: 'цель Большая или меньше; провал — отталкиваете её на 15 футов',
  }),
  man('rally', 'Воодушевление', 'Rally', {
    cost: 'bonus', tgt: { n: 1, self: false }, thp: `${DIE} + mod.cha`, note: 'союзник, который видит или слышит, получает временные хиты',
  }),
  man('riposte', 'Ответный удар', 'Riposte', {
    cost: 'reaction', when: 'missed-me', grant: { n: 1, only: 'melee-weapon', dmg: DMG }, note: 'кость к урону, если попали',
  }),
  man('sweeping-attack', 'Широкий удар', 'Sweeping Attack', {
    cost: 'free', if: 'atk:melee & atk:weapon', when: 'my-hit', dmg: [{ d: DIE, t: 'weapon', apart: 'other' }],
    note: 'рукопашная атака; второе существо в 5 футах от цели и в вашей досягаемости получает урон, равный кости, если тот же бросок попал бы и по нему',
  }),
  man('trip-attack', 'Сбивающая атака', 'Trip Attack', {
    cost: 'free', if: 'atk:weapon', when: 'my-hit', dmg: DMG, save: { ab: 'str', dc: DC, full: true }, cond: [{ id: 'prone' }], note: 'цель Большая или меньше; провал — сбита с ног',
  }),
  // «Котёл Таши»
  man('ambush', 'Засада', 'Ambush', {
    cost: 'free', ...CHECK, kinds: ['stealth', 'init'], check: { skill: 'stealth' }, note: 'прибавьте к проверке Ловкости (Скрытность) или к инициативе; не когда недееспособен',
  }, { book: 'tce', page: 42 }),
  man('bait-and-switch', 'Подмена', 'Bait and Switch', {
    cost: 'free', if: 'turn:own', roll: DIE, tgt: { n: 1, self: true }, eff: { id: 'bait-and-switch', dur: '1 round', end: 'turn-start', keep: true, mods: [{ k: 'ac', v: 'n' }] },
    note: 'в свой ход, за 5 футов перемещения: меняетесь местами с согласным существом в 5 футах, без провоцированных атак; выпавшее — к КД вам или ему до начала вашего хода',
  }, { book: 'tce', page: 42 }),
  man('brace', 'Встречный удар', 'Brace', {
    cost: 'reaction', when: 'enter-reach', grant: { n: 1, only: 'melee-weapon', dmg: DMG }, note: 'атака тем рукопашным оружием, что в руках; кость к урону, если попали',
  }, { book: 'tce', page: 42 }),
  man('commanding-presence', 'Властное присутствие', 'Commanding Presence', {
    cost: 'free', ...CHECK, kinds: FACE, check: { skill: FACE }, note: 'прибавьте к проверке Харизмы (Запугивание, Выступление или Убеждение)',
  }, { book: 'tce', page: 42 }),
  man('grappling-strike', 'Удар с захватом', 'Grappling Strike', {
    // кость идёт не в урон, а к захвату: предлагается после урона, со своим броском Атлетики (ОЩ-31)
    cost: 'bonus', if: 'atk:melee & turn:own', when: 'my-dmg', roll: DIE, check: { skill: 'athletics', vs: ['athletics', 'acrobatics'] }, note: 'сразу после попадания рукопашной атакой в свой ход: попытка захвата, кость к проверке Силы (Атлетика)',
  }, { book: 'tce', page: 42 }),
  man('quick-toss', 'Быстрый бросок', 'Quick Toss', {
    cost: 'bonus', grant: { n: 1, only: 'thrown', dmg: DMG }, note: 'метательным оружием, его можно выхватить этой же атакой; кость к урону, если попали',
  }, { book: 'tce', page: 42 }),
  man('tactical-assessment', 'Тактическая оценка', 'Tactical Assessment', {
    cost: 'free', ...CHECK, kinds: WITS, check: { skill: WITS }, note: 'прибавьте к проверке Интеллекта (Анализ или История) или Мудрости (Проницательность)',
  }, { book: 'tce', page: 42 }),
];
