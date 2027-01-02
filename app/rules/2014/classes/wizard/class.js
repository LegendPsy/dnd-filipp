// Волшебник (Wizard), «Книга игрока» 2014, с необязательным умением «Котла Таши» (Формулы заговоров).
// Внесено заново из правил (этап F, тред «Сделать класс волшебника»). Сверка: таблица и умения класса по английскому
// оригиналу (PHB 2014 стр. 112–115; зеркало 5etools, class-wizard.json, источник PHB, редакция classic = 2014).
// Русские названия сверены со страницами dnd.su.
// Тексты на экран пишет тред текстов; здесь только короткие имена и заметки для разработчика.
// Ячейки заклинаний — общая таблица полного заклинателя (dict.FULL_SLOTS), проверка в tests/rules/wizard.test.js.

/** Таблица «Волшебник», колонки по уровням 1–20 (как в книге, числом). */
const COLS = {
  // «Известные заговоры»: 3 на 1–3, 4 на 4–9, 5 с 10 уровня
  cantrips: [3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
};

/** Книга заклинаний на уровнях: шесть заклинаний 1 круга на 1 уровне, дальше по два на каждом уровне волшебника. */
const BOOK_COUNT = /** @type {Record<number, number>} */ ({ 1: 6 });
for (let k = 2; k <= 20; k++) BOOK_COUNT[k] = 2;

/** @type {any} */
export const wizard = {
  id: 'wizard', n: 'Волшебник', en: 'Wizard', book: 'phb', page: 112, srd: true,
  hd: 6,
  saves: ['int', 'wis'],
  prof: {
    armor: [],
    // кинжалы, дротики, пращи, боевые посохи, лёгкие арбалеты
    weapons: ['dagger', 'dart', 'sling', 'quarterstaff', 'light-crossbow'],
    tools: [],
  },
  // два навыка: История, Магия, Медицина, Проницательность, Анализ, Религия
  skills: { n: 2, from: ['arcana', 'history', 'insight', 'investigation', 'medicine', 'religion'] },
  // мультикласс: Интеллект не ниже 13; вторым классом владений не даёт
  multi: { need: { score: { int: 13 } } },
  equip: [
    { or: [[{ id: 'quarterstaff' }], [{ id: 'dagger' }]] },
    { or: [[{ id: 'component-pouch' }], [{ any: 'arcane-focus' }]] },
    { or: [[{ id: 'scholars-pack' }], [{ id: 'explorers-pack' }]] },
    { id: 'spellbook' },
  ],
  // вместо снаряжения класса и предыстории
  gold: '4d4 * 10',
  // книга: готовит модификатор Интеллекта + уровень волшебника (не меньше одного) из книги после продолжительного отдыха;
  // ритуалом — любое заклинание-ритуал из книги, даже не подготовленное
  cast: { ab: 'int', kind: 'book', slots: 'full', list: 'wizard', focus: 'arcane', ritual: 'book', prep: 'max(1, mod.int + clvl)' },
  cols: COLS,
  levels: {
    1: ['spellcasting-wizard', 'arcane-recovery'],
    2: ['arcane-tradition'],
    3: ['cantrip-formulas'],
    4: ['asi'],
    8: ['asi'],
    12: ['asi'],
    16: ['asi'],
    18: ['spell-mastery'],
    19: ['asi'],
    20: ['signature-spells'],
  },
  feats: [
    {
      // Заговоры по колонке. Книга: шесть заклинаний 1 круга на 1 уровне, по два на каждом новом уровне — круга, для которого
      // есть ячейки. Найденные заклинания переписываются командой book.copy (state.book): 50 зм и 2 часа за круг.
      // Подготовка — только из книги (cast.prep); ритуал — прямо из книги.
      id: 'spellcasting-wizard', n: 'Использование заклинаний', en: 'Spellcasting',
      choose: [
        { id: 'wizard-cantrips', n: 'Заговоры', from: { spells: { lists: ['wizard'], lvl: [0] } }, total: 'col.cantrips' },
        { id: 'wizard-spellbook', n: 'Книга заклинаний', from: { spells: { lists: ['wizard'], lvl: 'slot' } }, count: BOOK_COUNT, how: 'book' },
      ],
      note: 'потерянную книгу восстанавливают так же: подготовленные заклинания переписываются за 1 час и 10 зм за круг',
    },
    {
      // Раз в день после короткого отдыха: вернуть ячейки суммой кругов до половины уровня волшебника (вверх), не выше 5 круга.
      id: 'arcane-recovery', n: 'Магическое восстановление', en: 'Arcane Recovery',
      acts: [{ id: 'arcane-recovery', n: 'Магическое восстановление', cost: 'free', when: 'rest-short', use: { n: 1, on: 'long' }, hook: 'recover-slots', note: 'когда заканчиваете короткий отдых' }],
    },
    { id: 'arcane-tradition', n: 'Магические традиции', en: 'Arcane Tradition', note: 'выбор подкласса на 2 уровне (LevelEntry.sub); умения на 2, 6, 10, 14 уровнях' },
    {
      // После продолжительного отдыха, сверившись с формулами в книге, можно заменить один заговор волшебника другим заговором волшебника.
      id: 'cantrip-formulas', n: 'Формулы заговоров', en: 'Cantrip Formulas', book: 'tce', opt: 'swaps',
      rest: { swap: 'wizard-cantrips' },
      note: 'замена одного заговора после продолжительного отдыха: окно «Отдых»',
    },
    {
      // Одно заклинание 1 круга и одно 2 круга из книги: пока подготовлены, накладываются на своём круге без ячейки.
      // Выше круга — ячейкой как обычно. 8 часов учёбы — заменить одно или оба на другие того же круга.
      id: 'spell-mastery', n: 'Мастерство заклинателя', en: 'Spell Mastery',
      choose: [
        { id: 'spell-mastery-1', n: 'Заклинание I круга', from: { spells: { lists: ['wizard'], lvl: [1], book: true } }, count: { 18: 1 }, how: 'innate', swap: 'long' },
        { id: 'spell-mastery-2', n: 'Заклинание II круга', from: { spells: { lists: ['wizard'], lvl: [2], book: true } }, count: { 18: 1 }, how: 'innate', swap: 'long' },
      ],
      note: 'без ячейки — только пока заклинание подготовлено; замена за 8 часов учёбы',
    },
    {
      // Два заклинания 3 круга из книги: всегда подготовлены и не в лимите; каждое раз до короткого или продолжительного
      // отдыха накладывается 3 кругом без ячейки. Выше круга — ячейкой.
      id: 'signature-spells', n: 'Фирменное заклинание', en: 'Signature Spells',
      choose: [{ id: 'signature-spells', n: 'Фирменное заклинание', from: { spells: { lists: ['wizard'], lvl: [3], book: true } }, count: { 20: 2 }, how: 'prepared', use: { n: 1, on: 'short' } }],
    },
  ],
  sub: { n: 'Магические традиции', at: 2 },
};
