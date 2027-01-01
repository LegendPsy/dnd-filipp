// Жрец (Cleric), «Книга игрока» 2014 (стр. 56–59), с необязательными умениями «Котла Таши».
// Внесено заново из правил (этап F, тред «Сделать класс жреца»). Сверка: английский оригинал PHB 2014
// (класс жреца в SRD 5.1; зеркало 5etools, class-cleric.json, источник PHB и TCE). Русские названия — по памяти dnd.su, ждут сверки.
// Тексты на экран пишет тред текстов; здесь только короткие имена и заметки для разработчика.
// Ячейки — общая таблица полного заклинателя (dict.FULL_SLOTS), проверка в tests/rules/cleric.test.js.

/** Таблица «Жрец», колонки по уровням 1–20 (как в книге, числом). */
const COLS = {
  // «Известные заговоры»: 3 на 1–3, 4 на 4–9, 5 с 10 уровня
  cantrips: [3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
};

/** Цена «Божественного канала»: одно использование. */
export const CHANNEL = [{ res: 'channel-divinity' }];

/** @type {any} */
export const cleric = {
  id: 'cleric', n: 'Жрец', en: 'Cleric', book: 'phb', page: 56, srd: true,
  hd: 8,
  saves: ['wis', 'cha'],
  // лёгкие и средние доспехи, щиты; простое оружие; инструментов нет
  prof: { armor: ['light', 'medium', 'shield'], weapons: ['simple'], tools: [] },
  // два навыка: История, Проницательность, Медицина, Убеждение, Религия
  skills: { n: 2, from: ['history', 'insight', 'medicine', 'persuasion', 'religion'] },
  // мультикласс: Мудрость не ниже 13; вторым классом — лёгкие и средние доспехи, щиты
  multi: { need: { score: { wis: 13 } }, prof: { armor: ['light', 'medium', 'shield'] } },
  equip: [
    // боевой молот — если владеет (Буря, Война, Сумерки и др.)
    { or: [[{ id: 'mace' }], [{ id: 'warhammer' }]] },
    // кольчуга — если владеет тяжёлыми доспехами
    { or: [[{ id: 'scale-mail' }], [{ id: 'leather-armor' }], [{ id: 'chain-mail' }]] },
    { or: [[{ id: 'light-crossbow' }, { id: 'bolt', n: 20 }], [{ any: 'simple' }]] },
    { or: [[{ id: 'priests-pack' }], [{ id: 'explorers-pack' }]] },
    { id: 'shield' }, { any: 'holy-symbol' },
  ],
  // вместо снаряжения класса и предыстории
  gold: '5d4 * 10',
  // готовит: модификатор Мудрости + уровень жреца (не меньше одного) после продолжительного отдыха; ритуалы — подготовленные
  cast: { ab: 'wis', kind: 'prepared', slots: 'full', list: 'cleric', focus: 'holy', ritual: 'prepared', prep: 'max(1, mod.wis + clvl)' },
  cols: COLS,
  levels: {
    1: ['spellcasting-cleric', 'divine-domain', 'cleric-extra-spells'],
    2: ['channel-divinity', 'turn-undead', 'harness-divine-power'],
    4: ['asi', 'cleric-cantrip-versatility'],
    5: ['destroy-undead'],
    8: ['asi'],
    10: ['divine-intervention'],
    12: ['asi'],
    16: ['asi'],
    19: ['asi'],
    20: ['divine-intervention-improvement'],
  },
  feats: [
    {
      // Заговоры по колонке. Заклинания 1+ круга готовятся из всего списка жреца (cast.prep), круг не выше доступной ячейки.
      id: 'spellcasting-cleric', n: 'Использование заклинаний', en: 'Spellcasting',
      choose: [{ id: 'cleric-cantrips', n: 'Заговоры', from: { spells: { lists: ['cleric'], lvl: [0] } }, total: 'col.cantrips', swap: 'asi-tce' }],
    },
    // Выбор подкласса на 1 уровне (LevelEntry.sub); доменные заклинания всегда подготовлены и не в лимите (у домена).
    { id: 'divine-domain', n: 'Божественный домен', en: 'Divine Domain', note: 'домен выбирается на 1 уровне; умения домена на 1, 2, 6, 8, 17 уровнях' },
    {
      id: 'cleric-extra-spells', n: 'Дополнительные заклинания жреца', en: 'Additional Cleric Spells', book: 'tce', opt: 'tce',
      note: 'расширяет список жреца: у заклинаний пометка listsOpt: cleric',
    },
    {
      // Два эффекта на выбор (Изгнание нежити и эффект домена); 1 раз, с 6 уровня 2, с 18 — 3; возвращается после короткого или продолжительного отдыха.
      // Сл спасброска эффектов канала — Сл заклинаний жреца.
      id: 'channel-divinity', n: 'Божественный канал', en: 'Channel Divinity',
      res: [{ id: 'channel-divinity', n: 'Божественный канал', max: 'step(clvl, 2:1, 6:2, 18:3)', on: 'short', share: true }],
    },
    {
      // Действием: нежить в 30 футах, что видит или слышит, — спасбросок Мудрости; провал — изгнана на минуту или пока не получит урон.
      id: 'turn-undead', n: 'Божественный канал: Изгнание нежити', en: 'Channel Divinity: Turn Undead',
      acts: [{
        id: 'turn-undead', n: 'Изгнание нежити', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis' }, tags: ['undead'],
        note: 'изгнанная нежить уходит от вас как можно дальше, не подходит ближе 30 футов, без реакций; действием только Рывок или попытка освободиться, некуда идти — Уклонение',
      }],
    },
    {
      // Бонусным действием за использование канала вернуть одну потраченную ячейку круга не выше половины бонуса мастерства (вверх).
      // Раз до продолжительного отдыха; с 6 уровня дважды, с 18 — трижды.
      id: 'harness-divine-power', n: 'Божественный канал: Обуздание божественной силы', en: 'Channel Divinity: Harness Divine Power', book: 'tce', opt: 'tce',
      acts: [{ id: 'harness-divine-power', n: 'Обуздание божественной силы', cost: 'bonus', pay: CHANNEL, use: { n: 'step(clvl, 2:1, 6:2, 18:3)', on: 'long' }, hook: 'harness-divine-power' }],
    },
    {
      // На уровне с «Увеличением характеристик» можно заменить один заговор жреца другим заговором жреца.
      id: 'cleric-cantrip-versatility', n: 'Универсальность заговоров', en: 'Cantrip Versatility', book: 'tce', opt: 'swaps',
      note: 'замена записана у выбора заговоров: swap asi-tce',
    },
    {
      // Нежить с показателем опасности не выше порога, провалившая спасбросок от Изгнания нежити, сразу уничтожена:
      // 1/2 с 5 уровня, 1 с 8, 2 с 11, 3 с 14, 4 с 17.
      id: 'destroy-undead', n: 'Уничтожение нежити', en: 'Destroy Undead', lifts: ['turn-undead'],
      mods: [{ k: 'x.destroy_cr', v: 'step(clvl, 5:0.5, 8:1, 11:2, 14:3, 17:4)' }],
      note: 'порог показателя опасности — x.destroy_cr',
    },
    {
      // Действием попросить божество о помощи: к100 не больше уровня жреца — божество вмешивается (что именно, решает мастер),
      // и следующее вмешательство через 7 дней; иначе — снова после продолжительного отдыха.
      id: 'divine-intervention', n: 'Божественное вмешательство', en: 'Divine Intervention',
      acts: [{ id: 'divine-intervention', n: 'Божественное вмешательство', cost: 'action', till: 19, use: { n: 1, on: 'long' }, roll: '1d100', note: 'успех, если выпало не больше уровня жреца; после успеха — снова только через 7 дней: считайте дни сами' }],
    },
    { id: 'divine-intervention-improvement', n: 'Улучшенное божественное вмешательство', en: 'Divine Intervention Improvement',
      acts: [{ id: 'divine-intervention-sure', n: 'Божественное вмешательство', cost: 'action', use: { n: 1, on: 'long' }, note: 'удаётся само, без броска к100; снова только через 7 дней: считайте дни сами' }] },
  ],
  sub: { n: 'Божественный домен', at: 1 },
};
