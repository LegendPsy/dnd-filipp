// Воин (Fighter), «Книга игрока» 2014 (стр. 70–72), с необязательным умением «Котла Таши» (Универсальность воина).
// Внесено заново из правил (этап F, тред «Сделать класс воина»). Сверка: английский оригинал PHB 2014
// (класс воина в SRD 5.1; зеркало 5etools, class-fighter.json, источник PHB). Русские названия — как на dnd.su.
// Тексты на экран пишет тред текстов; здесь только короткие имена и заметки для разработчика.
// Таблица класса — бонус мастерства и умения; своих колонок у воина нет (заклинания — у Мистического рыцаря).

import { FIGHTER_STYLES } from '../../options/fighting-styles.js';

/** @type {any} */
export const fighter = {
  id: 'fighter', n: 'Воин', en: 'Fighter', book: 'phb', page: 70, srd: true,
  hd: 10,
  saves: ['str', 'con'],
  prof: { armor: ['light', 'medium', 'heavy', 'shield'], weapons: ['simple', 'martial'], tools: [] },
  // два навыка: Акробатика, Уход за животными, Атлетика, История, Проницательность, Запугивание, Восприятие, Выживание
  skills: { n: 2, from: ['acrobatics', 'animals', 'athletics', 'history', 'insight', 'intimidation', 'perception', 'survival'] },
  // мультикласс: Сила 13 или Ловкость 13; вторым классом — лёгкие и средние доспехи, щиты, простое и воинское оружие
  multi: { need: { any: [{ str: 13 }, { dex: 13 }] }, prof: { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'] } },
  equip: [
    { or: [[{ id: 'chain-mail' }], [{ id: 'leather-armor' }, { id: 'longbow' }, { id: 'arrow', n: 20 }]] },
    { or: [[{ any: 'martial' }, { id: 'shield' }], [{ any: 'martial', n: 2 }]] },
    { or: [[{ id: 'light-crossbow' }, { id: 'bolt', n: 20 }], [{ id: 'handaxe', n: 2 }]] },
    { or: [[{ id: 'dungeoneers-pack' }], [{ id: 'explorers-pack' }]] },
  ],
  // вместо снаряжения класса и предыстории
  gold: '5d4 * 10',
  levels: {
    1: ['fighting-style', 'second-wind'],
    2: ['action-surge'],
    3: ['martial-archetype'],
    4: ['asi', 'martial-versatility'],
    5: ['extra-attack'],
    6: ['asi'],
    8: ['asi'],
    9: ['indomitable'],
    11: ['extra-attack'],
    12: ['asi'],
    13: ['indomitable'],
    14: ['asi'],
    16: ['asi'],
    17: ['action-surge', 'indomitable'],
    19: ['asi'],
    20: ['extra-attack'],
  },
  feats: [
    {
      // Один стиль из группы; дважды один и тот же нельзя (Чемпион на 10 уровне берёт второй — свой выбор).
      id: 'fighting-style', n: 'Боевой стиль', en: 'Fighting Style',
      choose: [{ id: 'fighter-style', n: 'Боевой стиль', from: { grp: 'fighting-style', only: FIGHTER_STYLES }, swap: 'asi-tce' }],
    },
    {
      // Бонусным действием в свой ход: 1к10 + уровень воина хитов; возвращается после короткого или продолжительного отдыха.
      id: 'second-wind', n: 'Второе дыхание', en: 'Second Wind',
      acts: [{ id: 'second-wind', n: 'Второе дыхание', cost: 'bonus', use: { n: 1, on: 'short' }, tgt: { self: 'only' }, heal: '1d10 + clvl' }],
    },
    {
      // В свой ход ещё одно действие; с 17 уровня — два раза до отдыха, но не больше раза за ход (hook action-surge).
      id: 'action-surge', n: 'Всплеск действий', en: 'Action Surge',
      acts: [{ id: 'action-surge', n: 'Всплеск действий', cost: 'free', use: { n: 'step(clvl, 2:1, 17:2)', on: 'short' }, hook: 'action-surge', note: 'в свой ход; не больше раза за ход' }],
    },
    { id: 'martial-archetype', n: 'Воинский архетип', en: 'Martial Archetype', note: 'выбор подкласса на 3 уровне (LevelEntry.sub); умения на 3, 7, 10, 15, 18 уровнях' },
    {
      // На уровне с «Увеличением характеристик» можно заменить боевой стиль и один приём.
      id: 'martial-versatility', n: 'Универсальность воина', en: 'Martial Versatility', book: 'tce', opt: 'swaps',
      note: 'замена записана у выборов: swap asi-tce у боевого стиля и приёмов',
    },
    // Действием Атака — две атаки с 5 уровня, три с 11-го, четыре с 20-го.
    { id: 'extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 'step(clvl, 5:2, 11:3, 20:4)' }] },
    {
      // Перебросить проваленный спасбросок, взять новый бросок: раз, с 13 уровня — два, с 17-го — три раза до продолжительного отдыха.
      id: 'indomitable', n: 'Упорный', en: 'Indomitable',
      acts: [{ id: 'indomitable', n: 'Упорный', hook: 'reroll-fail', cost: 'free', when: 'fail-save', use: { n: 'step(clvl, 9:1, 13:2, 17:3)', on: 'long' }, note: 'переброс командой reroll с via: indomitable; новый бросок берётся всегда' }],
    },
  ],
  sub: { n: 'Воинский архетип', at: 3 },
};
