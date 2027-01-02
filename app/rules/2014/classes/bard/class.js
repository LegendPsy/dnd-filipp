// Бард (Bard), «Книга игрока» 2014 (стр. 51–55), с необязательными умениями «Котла Таши» (стр. 27:
// Дополнительные заклинания барда, Магическое вдохновение, Многогранность барда).
// Внесено заново из правил (этап F, тред «Сделать класс барда»). Сверка: английский оригинал PHB 2014
// (класс барда в SRD 5.1; зеркало 5etools, class-bard.json, источники PHB и TCE). Русские названия сверены со страницами dnd.su.
// Тексты на экран пишет тред текстов; здесь только короткие имена и заметки для разработчика.
// Ячейки — общая таблица полного заклинателя. Проверка — tests/rules/bard.test.js.

import { SKILLS } from '../../../../engine/format/dict.js';
import { BARD, BI, ALL_LISTS } from './parts.js';

/** Таблица «Бард» (PHB стр. 52), колонки по уровням 1–20 (как в книге, числом). */
const COLS = {
  // «Известные заговоры»
  cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
  // «Известные заклинания» — вместе с Магическими тайнами (книга: «входят в число известных заклинаний»)
  known: [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22],
  // из них Тайны магии: по два на 10, 14 и 18 уровнях (не колонка книги — разбивка для выбора)
  secrets: [0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 4, 4, 4, 4, 6, 6, 6],
  // кость Бардовского вдохновения: к6, к8 с 5, к10 с 10, к12 с 15
  insp: [6, 6, 6, 6, 8, 8, 8, 8, 8, 10, 10, 10, 10, 10, 12, 12, 12, 12, 12, 12],
  // кость Песни отдыха (со 2 уровня): к6, к8 с 9, к10 с 13, к12 с 17
  song: [0, 6, 6, 6, 6, 6, 6, 6, 8, 8, 8, 8, 10, 10, 10, 10, 12, 12, 12, 12],
};

/** Компетентность барда: два навыка, которыми владеете (3 уровень), ещё два на 10-м. Без владения ядро её не прибавляет. */
const expertise = {
  id: 'bard-expertise-pick', n: 'Компетентность: навыки', count: { 3: 2, 10: 2 }, swap: 'asi-tce',
  from: { opts: Object.entries(SKILLS).map(([k, v]) => ({ id: `bard-expertise-${k}`, n: v.n, mods: [{ k: `skill.exp.${k}` }] })) },
};

/** @type {any} */
export const bard = {
  id: BARD, n: 'Бард', en: 'Bard', book: 'phb', page: 51, srd: true,
  hd: 8,
  saves: ['dex', 'cha'],
  // лёгкие доспехи; простое оружие, ручные арбалеты, длинные мечи, рапиры, короткие мечи; три музыкальных инструмента — выбором (bard-instruments)
  prof: { armor: ['light'], weapons: ['simple', 'hand-crossbow', 'longsword', 'rapier', 'shortsword'], tools: [] },
  // три любых навыка
  skills: { n: 3, from: 'any' },
  // мультикласс: Харизма 13; вторым классом — лёгкие доспехи, один любой навык, один музыкальный инструмент
  multi: { need: { score: { cha: 13 } }, prof: { armor: ['light'] }, skills: 1 },
  equip: [
    { or: [[{ id: 'rapier' }], [{ id: 'longsword' }], [{ any: 'simple' }]] },
    { or: [[{ id: 'diplomats-pack' }], [{ id: 'entertainers-pack' }]] },
    { or: [[{ id: 'lute' }], [{ any: 'music' }]] },
    { id: 'leather-armor' }, { id: 'dagger' },
  ],
  // вместо снаряжения класса и предыстории
  gold: '5d4 * 10',
  // знает заклинания; известное с пометкой ритуала накладывает ритуалом; фокус — музыкальный инструмент
  cast: { ab: 'cha', kind: 'known', slots: 'full', list: BARD, focus: 'music', ritual: 'known' },
  cols: COLS,
  levels: {
    1: ['spellcasting-bard', 'bardic-inspiration', 'bard-instruments', 'bard-extra-spells'],
    2: ['jack-of-all-trades', 'song-of-rest', 'magical-inspiration'],
    3: ['bard-college', 'bard-expertise'],
    4: ['asi', 'bardic-versatility'],
    5: ['font-of-inspiration'],
    6: ['countercharm'],
    8: ['asi'],
    10: ['bard-expertise', 'magical-secrets'],
    12: ['asi'],
    14: ['magical-secrets'],
    16: ['asi'],
    18: ['magical-secrets'],
    19: ['asi'],
    20: ['superior-inspiration'],
  },
  feats: [
    {
      // Заговоры по колонке; известные заклинания 1+ круга — колонка «Известные заклинания» без Магических тайн (их выбор отдельный);
      // круг не выше доступной ячейки; при новом уровне барда одно известное можно заменить заклинанием списка барда.
      id: 'spellcasting-bard', n: 'Использование заклинаний', en: 'Spellcasting',
      choose: [
        { id: 'bard-cantrips', n: 'Заговоры', from: { spells: { lists: [BARD], lvl: [0] } }, total: 'col.cantrips', swap: 'asi-tce' },
        { id: 'bard-spells', n: 'Известные заклинания', from: { spells: { lists: [BARD], lvl: 'slot' } }, total: 'col.known - col.secrets', swap: 'level' },
      ],
    },
    {
      // Бонусным действием одно существо (не вы) в 60 футах, которое вас слышит, получает кость вдохновения; 10 минут, раз — к проверке,
      // атаке или спасброску (можно после броска к20, до объявления итога). Одна кость на существо. Использований — Харизма (не меньше 1),
      // все возвращаются после продолжительного отдыха (с 5 уровня — и короткого).
      id: 'bardic-inspiration', n: 'Вдохновение барда', en: 'Bardic Inspiration',
      res: [{ id: 'bardic-inspiration', n: 'Вдохновение барда', max: 'max(1, mod.cha)', on: 'long', die: 'col.insp' }],
      acts: [{ id: 'bardic-inspiration', n: 'Вдохновение барда', cost: 'bonus', pay: BI, range: 60, tgt: { n: 1 }, note: 'другое существо, которое вас слышит; кость (к6–к12) 10 минут, раз к проверке, атаке или спасброску; у существа только одна такая кость' }],
    },
    {
      // Три музыкальных инструмента на выбор (вторым классом — один).
      id: 'bard-instruments', n: 'Музыкальные инструменты', en: 'Tool Proficiency',
      choose: [{ id: 'bard-instruments-pick', n: 'Музыкальные инструменты', from: { tools: 'music' }, count: 3, multi: 1 }],
    },
    {
      id: 'bard-extra-spells', n: 'Дополнительные заклинания барда', en: 'Additional Bard Spells', book: 'tce', opt: 'tce',
      note: 'расширяет список барда: у заклинаний пометка listsOpt: bard',
    },
    // Половина бонуса мастерства (вниз) к проверкам характеристик без владения — и к инициативе (это проверка Ловкости).
    { id: 'jack-of-all-trades', n: 'Мастер на все руки', en: 'Jack of All Trades', mods: [{ k: 'check.half' }] },
    {
      // Короткий отдых: вы и дружественные существа, слышавшие вас, восстанавливая хиты костями хитов, получают ещё кость песни.
      id: 'song-of-rest', n: 'Песнь отдыха', en: 'Song of Rest',
      acts: [{ id: 'song-of-rest', n: 'Песнь отдыха', cost: 'free', when: 'rest-short', restHd: true, auto: true, tgt: { n: 1, self: true }, heal: '1d(col.song)', note: 'вам и каждому, кто в конце короткого отдыха восстановил хиты костями хитов и слышал вас' }],
    },
    {
      // «Котёл Таши»: существо с вашей костью вдохновения прибавляет её к лечению или урону своего заклинания (одной цели).
      id: 'magical-inspiration', n: 'Магическое вдохновение', en: 'Magical Inspiration', book: 'tce', opt: 'tce',
      note: 'кость вдохновения можно прибавить к хитам, которые восстанавливает заклинание, или к его урону по одной цели',
    },
    { id: 'bard-college', n: 'Коллегия бардов', en: 'Bard College', note: 'выбор подкласса на 3 уровне (LevelEntry.sub); умения коллегии на 3, 6, 14 уровнях' },
    {
      // Двойной бонус мастерства к двум навыкам, которыми владеете; ещё два — на 10 уровне.
      id: 'bard-expertise', n: 'Компетентность', en: 'Expertise',
      choose: [expertise],
      note: 'только навыки, которыми владеете',
    },
    {
      // «Котёл Таши»: на уровне с «Увеличением характеристик» заменить навык Компетентности или заговор барда.
      id: 'bardic-versatility', n: 'Многогранность барда', en: 'Bardic Versatility', book: 'tce', opt: 'swaps',
      note: 'замены записаны у выборов: swap asi-tce у заговоров и Компетентности',
    },
    // Все использования вдохновения возвращаются и после короткого отдыха.
    { id: 'font-of-inspiration', n: 'Источник вдохновения', en: 'Font of Inspiration', lifts: ['bardic-inspiration'], mods: [{ k: 'back.bardic-inspiration.short', v: 'max(1, mod.cha)' }], note: 'возвращаются все: столько же, сколько всего использований' },
    {
      // Действием выступление до конца следующего хода: вы и дружественные в 30 футах, кто слышит, — преимущество на спасброски от испуга и очарования.
      id: 'countercharm', n: 'Контрочарование', en: 'Countercharm',
      acts: [{
        id: 'countercharm', n: 'Контрочарование', cost: 'action',
        eff: { id: 'countercharm', dur: 'next-turn-end', end: 'incapacitated', mods: [{ k: 'adv.save', if: 'vs:charmed|frightened' }] },
        note: 'и дружественным существам в 30 футах, которые вас слышат; кончается, если вы недееспособны, лишены голоса или прервали сами',
      }],
    },
    {
      // Два заклинания любых классов (круг, который вы можете накладывать, или заговор) — ещё по два на 14 и 18 уровнях.
      // Считаются заклинаниями барда и входят в «Известные заклинания» (колонка secrets вычтена из обычного выбора).
      id: 'magical-secrets', n: 'Тайны магии', en: 'Magical Secrets',
      choose: [{ id: 'magical-secrets', n: 'Тайны магии', from: { spells: { lists: ALL_LISTS, lvl: 'slot+0' } }, count: { 10: 2, 14: 2, 18: 2 }, swap: 'level', swapWith: 'bard-spells', swapFrom: { spells: { lists: [BARD], lvl: 'slot' } } }],
    },
    // Бросок инициативы без оставшихся использований вдохновения — одно возвращается.
    { id: 'superior-inspiration', n: 'Превосходное вдохновение', en: 'Superior Inspiration', lifts: ['bardic-inspiration'], mods: [{ k: 'back.bardic-inspiration.init-empty', v: 1 }] },
  ],
  sub: { n: 'Коллегия бардов', at: 3 },
};
