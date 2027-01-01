// Колдун (Warlock), «Книга игрока» 2014 (стр. 105–111), с необязательными умениями «Котла Таши».
// Внесено заново из правил (этап F, тред «Сделать класс колдуна»). Сверка: английский оригинал PHB 2014
// (класс колдуна в SRD 5.1; зеркало 5etools, class-warlock.json, источник PHB и TCE). Русские названия — по памяти dnd.su, ждут сверки.
// Тексты на экран пишет тред текстов; здесь только короткие имена и заметки для разработчика.
// Магия договора: ячейки отдельно от обычных (колонки slots и slot_lvl), все одного круга, возвращаются после короткого отдыха;
// потраченные — ресурс 'pact-slots' (engine/core/derive.js, PACT_RES). Проверка — tests/rules/warlock.test.js.

/** Таблица «Колдун», колонки по уровням 1–20 (как в книге, числом). */
const COLS = {
  // «Известные заговоры»
  cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
  // «Известные заклинания»
  known: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
  // «Ячейки заклинаний»
  slots: [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4],
  // «Уровень ячеек»
  slot_lvl: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
  // «Известные воззвания»
  invocations: [0, 2, 2, 2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8],
};

/** Цена «ячейкой колдуна»: одна ячейка магии договора. */
export const PACT_SLOT = [{ res: 'pact-slots' }];

/**
 * Таинственный арканум круга lvl: одно заклинание списка колдуна этого круга, без ячейки раз до продолжительного отдыха.
 * С «Котлом Таши» (Таинственная универсальность) — на уровне «Увеличения характеристик» с 12 уровня можно заменить другим того же круга.
 * @param {number} lvl
 */
const arcanum = (lvl) => ({
  id: `mystic-arcanum-${lvl}`, n: `Таинственный арканум (${lvl} круг)`, en: `Mystic Arcanum (${lvl}th level)`,
  choose: [{ id: `arcanum-${lvl}`, n: `Арканум ${lvl} круга`, from: { spells: { lists: ['warlock'], lvl: [lvl] } }, count: 1, use: { n: 1, on: 'long' }, swap: 'asi-tce' }],
});

/** @type {any} */
export const warlock = {
  id: 'warlock', n: 'Колдун', en: 'Warlock', book: 'phb', page: 105, srd: true,
  hd: 8,
  saves: ['wis', 'cha'],
  // лёгкие доспехи; простое оружие; инструментов нет
  prof: { armor: ['light'], weapons: ['simple'], tools: [] },
  // два навыка: Магия, Обман, История, Запугивание, Анализ, Природа, Религия
  skills: { n: 2, from: ['arcana', 'deception', 'history', 'intimidation', 'investigation', 'nature', 'religion'] },
  // мультикласс: Харизма не ниже 13; вторым классом — лёгкие доспехи, простое оружие
  multi: { need: { score: { cha: 13 } }, prof: { armor: ['light'], weapons: ['simple'] } },
  equip: [
    { or: [[{ id: 'light-crossbow' }, { id: 'bolt', n: 20 }], [{ any: 'simple' }]] },
    { or: [[{ id: 'component-pouch' }], [{ any: 'arcane-focus' }]] },
    { or: [[{ id: 'scholars-pack' }], [{ id: 'dungeoneers-pack' }]] },
    { id: 'leather-armor' }, { any: 'simple' }, { id: 'dagger', n: 2 },
  ],
  // вместо снаряжения класса и предыстории
  gold: '4d4 * 10',
  // знает заклинания; ячейки договора (slots 'pact'); ритуалов не накладывает (кроме Книги древних секретов и Договора цепи)
  cast: { ab: 'cha', kind: 'known', slots: 'pact', list: 'warlock', focus: 'arcane', ritual: false },
  cols: COLS,
  levels: {
    1: ['pact-magic', 'otherworldly-patron', 'warlock-extra-spells'],
    2: ['eldritch-invocations'],
    3: ['pact-boon'],
    4: ['asi', 'eldritch-versatility'],
    8: ['asi'],
    11: ['mystic-arcanum-6'],
    12: ['asi'],
    13: ['mystic-arcanum-7'],
    15: ['mystic-arcanum-8'],
    16: ['asi'],
    17: ['mystic-arcanum-9'],
    19: ['asi'],
    20: ['eldritch-master'],
  },
  feats: [
    {
      // Заговоры и известные заклинания по колонкам; круг известного — не выше «Уровня ячеек»; при новом уровне колдуна
      // одно известное можно заменить. Ячейки договора: сколько и какого круга — по колонкам, все возвращаются после короткого отдыха.
      id: 'pact-magic', n: 'Магия договора', en: 'Pact Magic',
      res: [{ id: 'pact-slots', n: 'Ячейки договора', max: 'col.slots', on: 'short' }],
      choose: [
        { id: 'warlock-cantrips', n: 'Заговоры', from: { spells: { lists: ['warlock'], lvl: [0] } }, total: 'col.cantrips', swap: 'asi-tce' },
        { id: 'warlock-spells', n: 'Известные заклинания', from: { spells: { lists: ['warlock'], lvl: 'slot' } }, total: 'col.known', swap: 'level' },
      ],
    },
    // Выбор подкласса на 1 уровне (LevelEntry.sub); расширенный список покровителя — заклинания, которые можно выбрать (Grant how 'list').
    { id: 'otherworldly-patron', n: 'Потусторонний покровитель', en: 'Otherworldly Patron', note: 'покровитель выбирается на 1 уровне; умения покровителя на 1, 6, 10, 14 уровнях' },
    {
      id: 'warlock-extra-spells', n: 'Дополнительные заклинания колдуна', en: 'Additional Warlock Spells', book: 'tce', opt: 'tce',
      note: 'расширяет список колдуна: у заклинаний пометка listsOpt: warlock',
    },
    {
      // Два воззвания на 2 уровне, дальше по колонке «Известные воззвания»; при новом уровне колдуна одно можно заменить.
      // Требование уровня — уровень колдуна (Option.lvl); требования договора и заговора — Option.pre.
      id: 'eldritch-invocations', n: 'Таинственные воззвания', en: 'Eldritch Invocations',
      choose: [{ id: 'invocations', n: 'Воззвания', from: { grp: 'invocation' }, count: { 2: 2, 5: 1, 7: 1, 9: 1, 12: 1, 15: 1, 18: 1 }, swap: 'level' }],
    },
    {
      // Один дар на 3 уровне; с «Котлом Таши» на уровне «Увеличения характеристик» можно сменить.
      id: 'pact-boon', n: 'Дар договора', en: 'Pact Boon',
      choose: [{ id: 'pact-boon', n: 'Дар договора', from: { grp: 'pact-boon' }, count: { 3: 1 }, swap: 'asi-tce' }],
    },
    {
      // На уровне с «Увеличением характеристик»: заменить заговор колдуна, дар договора или (с 12 уровня) заклинание арканума того же круга.
      id: 'eldritch-versatility', n: 'Таинственная универсальность', en: 'Eldritch Versatility', book: 'tce', opt: 'swaps',
      note: 'замены записаны у выборов: swap asi-tce у заговоров, дара договора и арканума; воззвания, на которые пропало право, меняются тут же',
    },
    arcanum(6), arcanum(7), arcanum(8), arcanum(9),
    {
      // Минута мольбы покровителю: вернуть все потраченные ячейки договора; раз до продолжительного отдыха.
      id: 'eldritch-master', n: 'Таинственный мастер', en: 'Eldritch Master',
      acts: [{ id: 'eldritch-master', n: 'Таинственный мастер', cost: 'special', use: { n: 1, on: 'long' }, hook: 'pact-restore', note: 'одна минута мольбы покровителю' }],
    },
  ],
  sub: { n: 'Потусторонний покровитель', at: 1 },
};
