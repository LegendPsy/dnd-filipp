// Друид (Druid), «Книга игрока» 2014, с необязательными умениями «Котла Таши».
// Внесено заново из правил (этап F, тред «Сделать следующий класс по плану»). Сверка: таблица и умения класса
// по английскому оригиналу (PHB 2014, стр. 64–67; D&D Beyond, страница класса с пометкой Legacy = редакция 2014)
// и по выписке правил с dnd.su (класс 89-druid), сделанной 2026-11-27 (/mnt/project-files/aradia-sheet/план-и-правила.md, часть 2).
// Тексты на экран пишет тред текстов; здесь только короткие имена и заметки для разработчика.
// Ячейки заклинаний — общая таблица полного заклинателя (dict.FULL_SLOTS), проверка в tests/rules/druid.test.js.
import { FAMILIAR } from '../../spells/level1.js';

/** Таблица «Друид», колонки по уровням 1–20 (как в книге, числом). */
const COLS = {
  // «Известные заговоры»: 2 на 1–3, 3 на 4–9, 4 с 10 уровня
  cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
};

/**
 * Дикий облик: зверь, которого друид видел. Ограничения по таблице «Облики зверей»:
 * 2 ур. — ПО до 1/4, без плавания и полёта; 4 ур. — до 1/2, без полёта; 8 ур. — до 1.
 * Длительность — половина уровня друида в часах (вниз). Переменные x.wild_* круг Луны поднимает своими изменениями.
 */
export const WILD_FORM = { kind: 'wild', from: { type: 'beast' }, cr: 'x.wild_cr', swim: 'x.wild_swim', fly: 'x.wild_fly', hours: 'clvl / 2' };

/** @type {any} */
export const druid = {
  id: 'druid', n: 'Друид', en: 'Druid', book: 'phb', page: 64, srd: true,
  hd: 8,
  saves: ['int', 'wis'],
  prof: {
    // лёгкие и средние доспехи, щиты (из металла друиды их не носят: заметка у «Друидического языка»)
    armor: ['light', 'medium', 'shield'],
    // боевые посохи, булавы, дротики, дубинки, кинжалы, копья, метательные копья, пращи, серпы, скимитары
    weapons: ['club', 'dagger', 'dart', 'javelin', 'mace', 'quarterstaff', 'scimitar', 'sickle', 'sling', 'spear'],
    tools: ['herbalism-kit'],
  },
  // два навыка: Магия, Уход за животными, Проницательность, Медицина, Природа, Восприятие, Религия, Выживание
  skills: { n: 2, from: ['arcana', 'animals', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival'] },
  // мультикласс: Мудрость не ниже 13; вторым классом — лёгкие и средние доспехи, щиты
  multi: { need: { score: { wis: 13 } }, prof: { armor: ['light', 'medium', 'shield'] } },
  equip: [
    { or: [[{ id: 'shield' }], [{ any: 'simple' }]] },
    { or: [[{ id: 'scimitar' }], [{ any: 'simple-melee' }]] },
    { id: 'leather-armor' }, { id: 'explorers-pack' }, { any: 'druid-focus' },
  ],
  // вместо снаряжения класса и предыстории
  gold: '2d4 * 10',
  // готовит: модификатор Мудрости + уровень друида (не меньше одного) после продолжительного отдыха; ритуалы — подготовленные
  cast: { ab: 'wis', kind: 'prepared', slots: 'full', list: 'druid', focus: 'druid', ritual: 'prepared', prep: 'max(1, mod.wis + clvl)' },
  cols: COLS,
  levels: {
    1: ['druidic', 'spellcasting-druid', 'druid-extra-spells'],
    2: ['wild-shape', 'druid-circle', 'wild-companion'],
    4: ['wild-shape-improvement', 'asi', 'cantrip-versatility'],
    8: ['wild-shape-improvement', 'asi'],
    12: ['asi'],
    16: ['asi'],
    18: ['timeless-body', 'beast-spells'],
    19: ['asi'],
    20: ['archdruid'],
  },
  feats: [
    // Тайный язык друидов: говорить и оставлять скрытые послания; заметить послание — Мудрость (Восприятие) Сл 15, прочесть — только магией.
    { id: 'druidic', n: 'Друидический язык', en: 'Druidic', mods: [{ k: 'lang.druidic' }], note: 'друиды не носят доспехи и щиты из металла (запрет класса, не правило ядра)' },
    {
      // Заговоры по колонке. Заклинания 1+ круга готовятся из всего списка друида (cast.prep), круг не выше доступной ячейки.
      id: 'spellcasting-druid', n: 'Использование заклинаний', en: 'Spellcasting',
      choose: [{ id: 'druid-cantrips', n: 'Заговоры', from: { spells: { lists: ['druid'], lvl: [0] } }, total: 'col.cantrips', swap: 'asi-tce' }],
    },
    {
      id: 'druid-extra-spells', n: 'Дополнительные заклинания друида', en: 'Additional Druid Spells', book: 'tce', opt: 'tce',
      note: 'расширяет список друида: у заклинаний пометка listsOpt: druid',
    },
    {
      // Действием — облик зверя, которого видел; 2 раза, возвращаются после короткого или продолжительного отдыха.
      // Выйти — бонусным действием; сам выходит при 0 хитов облика, без сознания, смерти; лишний урон переходит на друида.
      id: 'wild-shape', n: 'Дикий облик', en: 'Wild Shape',
      mods: [{ k: 'x.wild_cr', v: 0.25 }],
      res: [{ id: 'wild-shape', n: 'Дикий облик', max: 2, on: 'short' }],
      acts: [{ id: 'wild-shape', n: 'Дикий облик', cost: 'action', pay: [{ res: 'wild-shape' }], form: WILD_FORM, hook: 'wild-shape' }],
    },
    // 4 уровень: ПО до 1/2, можно с плаванием; 8 уровень: ПО до 1, можно с полётом.
    {
      id: 'wild-shape-improvement', n: 'Улучшение дикого облика', en: 'Wild Shape Improvement', lifts: ['wild-shape'],
      mods: [{ k: 'x.wild_cr', v: 'step(clvl, 4:0.5, 8:1)' }, { k: 'x.wild_swim', v: 1 }, { k: 'x.wild_fly', v: 'step(clvl, 4:0, 8:1)' }],
    },
    { id: 'druid-circle', n: 'Круг друидов', en: 'Druid Circle', note: 'выбор подкласса на 2 уровне (LevelEntry.sub); умения на 2, 6, 10, 14 уровнях' },
    {
      // Действием тратит одно использование Дикого облика и накладывает «Поиск фамильяра» без материальных компонентов;
      // фамильяр всегда фея и исчезает через часы, равные половине уровня друида.
      id: 'wild-companion', n: 'Дикий спутник', en: 'Wild Companion', book: 'tce', opt: 'tce',
      acts: [{ id: 'wild-companion', n: 'Дикий спутник', cost: 'action', pay: [{ res: 'wild-shape' }], summon: { ...FAMILIAR, as: ['fey'] }, note: 'Поиск фамильяра без материальных компонентов; фамильяр — всегда фея; держится часы, равные половине уровня друида' }],
    },
    {
      // На уровне с «Увеличением характеристик» можно заменить один заговор друида другим заговором друида.
      id: 'cantrip-versatility', n: 'Универсальность заговоров', en: 'Cantrip Versatility', book: 'tce', opt: 'swaps',
      note: 'замена записана у выбора заговоров: swap asi-tce',
    },
    // Стареет на 1 год за каждые 10 лет.
    { id: 'timeless-body', n: 'Безвременное тело', en: 'Timeless Body', mods: [{ k: 'immune.aging' }], note: 'стареет в 10 раз медленнее' },
    // В облике зверя накладывает заклинания друида с вербальными и соматическими компонентами (материальные — нет).
    { id: 'beast-spells', n: 'Заклинания зверя', en: 'Beast Spells', lifts: ['wild-shape'], mods: [{ k: 'cast.form' }], note: 'материальные компоненты в облике по-прежнему нужны' },
    // Дикий облик без ограничения; вербальные, соматические и материальные без цены (и не расходуемые) компоненты заклинаний друида не нужны.
    {
      id: 'archdruid', n: 'Архидруид', en: 'Archdruid', lifts: ['wild-shape'], hook: 'archdruid',
      mods: [{ k: 'free.wild-shape' }],
      note: 'компоненты V, S и M без цены у заклинаний друида не нужны',
    },
  ],
  sub: { n: 'Круг друидов', at: 2 },
};
