// Чародей (Sorcerer), «Книга игрока» 2014, с необязательными умениями «Котла Таши».
// Внесено заново из правил (тред D1), каждая цифра сверена с dnd.su (класс 101-sorcerer, редакция 2014).
// Тексты на экран пишет тред текстов (D3); здесь только короткие имена и заметки для разработчика.
// Ячейки заклинаний — общая таблица полного заклинателя (dict.FULL_SLOTS), проверка в tests/rules/sorcerer.test.js.

/** Таблица «Чародей», колонки по уровням 1–20 (как в книге, числом, а не формулой — так проще сверять глазами). */
const COLS = {
  // «Известные заговоры»
  cantrips: [4, 4, 4, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
  // «Известные заклинания»
  known: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15],
  // «Единицы чародейства» (появляются со 2 уровня, «Источник магии»)
  points: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
};

/** Цена создания ячейки в единицах чародейства (таблица «Создание ячеек заклинаний»): 1→2, 2→3, 3→5, 4→6, 5→7; выше 5 нельзя. */
export const SLOT_COST = 'step(slot, 1:2, 2:3, 3:5, 4:6, 5:7)';

/** @type {any} */
export const sorcerer = {
  id: 'sorcerer', n: 'Чародей', en: 'Sorcerer', book: 'phb', page: 99, srd: true,
  hd: 6,
  saves: ['con', 'cha'],
  prof: {
    armor: [],
    // боевые посохи, дротики, кинжалы, лёгкие арбалеты, пращи
    weapons: ['quarterstaff', 'dart', 'dagger', 'light-crossbow', 'sling'],
    tools: [],
  },
  // два навыка: Запугивание, Магия, Обман, Проницательность, Религия, Убеждение
  skills: { n: 2, from: ['intimidation', 'arcana', 'deception', 'insight', 'religion', 'persuasion'] },
  // мультикласс: Харизма не ниже 13; вторым классом владений не даёт
  multi: { need: { score: { cha: 13 } } },
  equip: [
    { or: [[{ id: 'light-crossbow' }, { id: 'bolt', n: 20 }], [{ any: 'simple' }]] },
    { or: [[{ id: 'component-pouch' }], [{ any: 'arcane-focus' }]] },
    { or: [[{ id: 'dungeoneers-pack' }], [{ id: 'explorers-pack' }]] },
    { id: 'dagger', n: 2 },
  ],
  // вместо снаряжения класса и предыстории
  gold: '3d4 * 10',
  cast: { ab: 'cha', kind: 'known', slots: 'full', list: 'sorcerer', focus: 'arcane', ritual: false },
  cols: COLS,
  levels: {
    1: ['spellcasting-sorcerer', 'sorcerous-origin', 'sorcerer-extra-spells'],
    2: ['font-of-magic'],
    3: ['metamagic'],
    4: ['asi', 'sorcerous-versatility'],
    5: ['magical-guidance'],
    8: ['asi'],
    10: ['metamagic'],
    12: ['asi'],
    16: ['asi'],
    17: ['metamagic'],
    19: ['asi'],
    20: ['sorcerous-restoration'],
  },
  feats: [
    {
      // Заговоры: 4 на 1 уровне, дальше по колонке. Заклинания 1+ круга: по колонке «Известные заклинания»,
      // круг не выше доступной ячейки; при каждом новом уровне чародея одно известное можно заменить.
      id: 'spellcasting-sorcerer', n: 'Использование заклинаний', en: 'Spellcasting',
      choose: [
        { id: 'sorcerer-cantrips', n: 'Заговоры', from: { spells: { lists: ['sorcerer'], lvl: [0] } }, total: 'col.cantrips', swap: 'asi-tce' },
        { id: 'sorcerer-spells', n: 'Известные заклинания', from: { spells: { lists: ['sorcerer'], lvl: 'slot' } }, total: 'col.known', swap: 'level' },
      ],
    },
    { id: 'sorcerous-origin', n: 'Происхождение чародея', en: 'Sorcerous Origin', note: 'выбор подкласса на 1 уровне (LevelEntry.sub); умения на 1, 6, 14, 18 уровнях' },
    {
      id: 'sorcerer-extra-spells', n: 'Дополнительные заклинания чародея', en: 'Additional Sorcerer Spells', book: 'tce', opt: 'tce',
      note: 'расширяет список чародея: у заклинаний пометка listsOpt: sorcerer (тред заклинаний D2)',
    },
    {
      // Единицы чародейства: столько, сколько в колонке, все возвращаются после продолжительного отдыха.
      // Свободное заклинательство: бонусным действием ячейка → единицы (по кругу ячейки) или единицы → ячейка до 5 круга;
      // созданная ячейка пропадает после продолжительного отдыха (hook flexible-casting).
      id: 'font-of-magic', n: 'Источник магии', en: 'Font of Magic',
      res: [{ id: 'sorcery-points', n: 'Единицы чародейства', max: 'col.points', on: 'long' }],
      acts: [
        { id: 'slot-to-points', n: 'Ячейка в единицы чародейства', cost: 'bonus', pay: [{ slot: 'any' }], hook: 'flexible-casting' },
        { id: 'points-to-slot', n: 'Единицы чародейства в ячейку', cost: 'bonus', pay: [{ res: 'sorcery-points', n: SLOT_COST }], hook: 'flexible-casting' },
      ],
    },
    {
      // Два варианта на 3 уровне, ещё по одному на 10 и 17. На заклинание — один вариант, если вариант не говорит иначе.
      id: 'metamagic', n: 'Метамагия', en: 'Metamagic',
      choose: [{ id: 'metamagic', n: 'Варианты метамагии', from: { grp: 'metamagic' }, count: { 3: 2, 10: 1, 17: 1 }, swap: 'asi-tce' }],
    },
    {
      // На уровне с «Увеличением характеристик» можно заменить один вариант метамагии или один заговор этого класса.
      id: 'sorcerous-versatility', n: 'Универсальность чародея', en: 'Sorcerous Versatility', book: 'tce', opt: 'tce',
      note: 'замены записаны у выборов: swap asi-tce у заговоров и метамагии',
    },
    {
      // Провалил проверку характеристики — 1 единица, перебросить к20, взять новый результат.
      id: 'magical-guidance', n: 'Волшебное указание', en: 'Magical Guidance', book: 'tce', opt: 'tce',
      acts: [{ id: 'magical-guidance', hook: 'reroll-fail', cost: 'free', when: 'fail-check', pay: [{ res: 'sorcery-points', n: 1 }], note: 'перебросить к20 проваленной проверки, новый результат обязателен' }],
    },
    // 4 единицы чародейства после короткого отдыха.
    { id: 'sorcerous-restoration', n: 'Чародейское восстановление', en: 'Sorcerous Restoration', mods: [{ k: 'back.sorcery-points.short', v: 4 }] },
  ],
  sub: { n: 'Происхождение чародея', at: 1 },
};
