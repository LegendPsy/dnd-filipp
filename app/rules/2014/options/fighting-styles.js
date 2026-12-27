// Боевые стили воина (группа «fighting-style»). Редакция 2014: шесть из «Книги игрока» (стр. 72, все в SRD 5.1)
// и пять необязательных из «Котла Таши» (стр. 41–42, нужно house.opt.tce). Внесено заново из правил (этап F, воин).
// Сверка: английский оригинал (зеркало 5etools, optionalfeatures, featureType FS:F). Один стиль дважды не берут.
// Паладин и следопыт берут стили из этой же группы, но не все: выбор ограничен списком only (FIGHTER_STYLES, PALADIN_STYLES).
// «Благословенный воин» (TCE) — только паладину, «Друидический воин» (TCE) — только следопыту; воин и черта «Посвящённый в боевое искусство» берут стили воина.

/**
 * @param {string} id @param {string} n @param {string} en @param {any} body @param {{book?: string, page?: number}} [more]
 */
const style = (id, n, en, body, more = {}) => {
  const { book = 'phb', page = 72 } = more;
  return { id, n, en, book, page, grp: 'fighting-style', ...(book === 'phb' ? { srd: true } : { opt: 'tce' }), ...body };
};

/** @type {any[]} */
export const fightingStyles = [
  // +2 к броскам атаки дальнобойным оружием; брошенный рукой пойманный снаряд (Отражение снарядов) — не оно
  style('archery', 'Стрельба', 'Archery', { mods: [{ k: 'atk.ranged-weapon', v: 2, if: '!atk:throw & !with:deflect-missiles-throw' }] }),
  // +1 к КД, пока надет доспех
  style('defense', 'Оборона', 'Defense', { mods: [{ k: 'ac', v: 1, if: 'armor:any' }] }),
  // рукопашное оружие в одной руке и никакого другого оружия: +2 к урону этим оружием
  style('dueling', 'Дуэлянт', 'Dueling', { mods: [{ k: 'dmg.melee-weapon', v: 2, if: 'wield:one & !atk:unarmed' }, { k: 'dmg.ranged-weapon', v: 2, if: 'wield:one & atk:throw' }] }),
  // 1 или 2 на кости урона рукопашного оружия, двуручного или универсального в двух руках, — переброс (новое значение берётся всегда)
  style('great-weapon-fighting', 'Сражение большим оружием', 'Great Weapon Fighting', {
    mods: [{ k: 'dmg.reroll', v: 2, if: 'atk:melee & weapon:two-handed|versatile & wield:two' }],
  }),
  // реакцией помеха атаке по другому существу в 5 футах от тебя; нужен щит
  style('protection', 'Защита', 'Protection', {
    acts: [{ id: 'protection', n: 'Защита', cost: 'reaction', when: 'ally-attacked', if: 'shield', note: 'атакующий бросает с помехой; цель — не вы, в 5 футах от вас, вы её видите' }],
  }),
  // сражение двумя оружиями: к урону второй атаки прибавляется модификатор характеристики
  style('two-weapon-fighting', 'Сражение двумя оружиями', 'Two-Weapon Fighting', { mods: [{ k: 'dmg.offhand.mod' }] }),
  // «Котёл Таши»
  // слепое зрение 10 футов: видит всё не за укрытием, даже ослеплённым и в темноте, и невидимых, если те не спрятались
  style('blind-fighting', 'Слепой бой', 'Blind Fighting', { mods: [{ k: 'sense.blindsight', v: 10 }] }, { book: 'tce', page: 41 }),
  // реакцией: по существу в 5 футах (не по тебе) попали — урон меньше на 1к10 + бонус мастерства; нужен щит или простое/воинское оружие
  style('interception', 'Перехват', 'Interception', {
    acts: [{ id: 'interception', n: 'Перехват', cost: 'reaction', when: 'ally-hit', if: 'wield:guard', roll: '1d10 + pb', note: 'урон цели меньше на выпавшее (не ниже 0); в руках щит или оружие' }],
  }, { book: 'tce', page: 41 }),
  // один приём Мастера боевых искусств и одна кость превосходства к6 (возвращается после короткого или продолжительного отдыха)
  style('superior-technique', 'Превосходящая техника', 'Superior Technique', {
    res: [{ id: 'superior-technique-die', n: 'Кость превосходства (Превосходящая техника)', max: 1, on: 'short', die: 6 }],
    choose: [{ id: 'superior-technique-maneuver', n: 'Приём', from: { grp: 'maneuver' } }],
  }, { book: 'tce', page: 41 }),
  // метательное оружие выхватывается этой же атакой; попал дальнобойной атакой метательным оружием — +2 к урону
  style('thrown-weapon-fighting', 'Бой метательным оружием', 'Thrown Weapon Fighting', {
    mods: [{ k: 'dmg.ranged-weapon', v: 2, if: 'weapon:thrown' }],
  }, { book: 'tce', page: 42 }),
  // безоружный удар 1к6 + Сила; без оружия и щита в руках — 1к8; в начале своего хода 1к4 дробящего схваченному тобой существу
  style('unarmed-fighting', 'Рукопашный бой', 'Unarmed Fighting', {
    mods: [{ k: 'unarmed.die', v: 6 }, { k: 'unarmed.die', v: 8, if: 'wield:none & !shield' }],
    acts: [{ id: 'unarmed-fighting-grapple', n: 'Сдавить схваченного', cost: 'free', when: 'turn-start', if: 'turn:own', turnOnce: 'unarmed-fighting-grapple', dmg: [{ d: '1d4', t: 'blunt' }], note: 'одно существо, которое вы держите в захвате' }],
  }, { book: 'tce', page: 42 }),
  // паладин, «Котёл Таши» (стр. 53): два заговора жреца; для вас это заклинания паладина, заклинательная характеристика — Харизма;
  // на каждом новом уровне паладина один можно заменить другим заговором жреца
  style('blessed-warrior', 'Благословенный воин', 'Blessed Warrior', {
    choose: [{ id: 'blessed-warrior-cantrips', n: 'Два заговора жреца', from: { spells: { lists: ['cleric'], lvl: [0] } }, count: 2, ab: 'cha', swap: 'level' }],
  }, { book: 'tce', page: 53 }),
  // два заговора друида; заклинательная характеристика — Мудрость; при новом уровне следопыта один можно заменить другим заговором друида
  style('druidic-warrior', 'Друидический воин', 'Druidic Warrior', {
    choose: [{ id: 'druidic-warrior-cantrips', n: 'Два заговора друида', from: { spells: { lists: ['druid'], lvl: [0] } }, count: 2, ab: 'wis', swap: 'level' }],
  }, { book: 'tce', page: 57 }),
];

/** Стили воина (PHB стр. 72, TCE стр. 41–42): их же берут Чемпион и черта «Посвящённый в боевое искусство». */
export const FIGHTER_STYLES = ['archery', 'defense', 'dueling', 'great-weapon-fighting', 'protection', 'two-weapon-fighting',
  'blind-fighting', 'interception', 'superior-technique', 'thrown-weapon-fighting', 'unarmed-fighting'];

/** Стили паладина (PHB стр. 84, TCE стр. 53). */
export const PALADIN_STYLES = ['defense', 'dueling', 'great-weapon-fighting', 'protection', 'blessed-warrior', 'blind-fighting', 'interception'];

/** Стили следопыта (PHB стр. 91, TCE стр. 57). */
export const RANGER_STYLES = ['archery', 'defense', 'dueling', 'two-weapon-fighting', 'blind-fighting', 'druidic-warrior', 'thrown-weapon-fighting'];
