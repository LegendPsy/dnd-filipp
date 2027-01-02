// Архетипы плута «Книги игрока» 2014: Вор (SRD 5.1, стр. 97), Убийца (стр. 97), Мистический ловкач (стр. 97–98).
// Внесено заново из правил (этап F, тред «Сделать класс плута»). Сверка: английский оригинал (зеркало 5etools, class-rogue.json).
// Русские названия сверены со страницами dnd.su.

import { ROGUE, DEX_DC } from './parts.js';

/** @type {any} */
export const thief = {
  id: 'thief', n: 'Вор', en: 'Thief', book: 'phb', page: 97, srd: true, cls: ROGUE,
  levels: { 3: ['fast-hands', 'second-story-work'], 9: ['supreme-sneak'], 13: ['use-magic-device'], 17: ['thiefs-reflexes'] },
  feats: [
    {
      // Бонусное действие Хитрого действия ещё и на: проверку Ловкости (Ловкость рук), воровские инструменты
      // (обезвредить ловушку или вскрыть замок) или действие Использование предмета.
      id: 'fast-hands', n: 'Быстрые руки', en: 'Fast Hands', lifts: ['cunning-action'],
      acts: [{ id: 'fast-hands', n: 'Быстрые руки', cost: 'bonus', note: 'Ловкость рук, воровские инструменты (ловушка или замок) или Использование предмета' }],
    },
    {
      // Лазание не стоит лишнего перемещения; прыжок с разбега дальше на Ловкость футов.
      id: 'second-story-work', n: 'Форточник', en: 'Second-Story Work',
      mods: [{ k: 'speed.climb', v: 'speed.walk' }, { k: 'jump.run', v: 'max(0, mod.dex)' }],
      note: 'прыжок в длину с разбега — дальше на столько футов, каков модификатор Ловкости',
    },
    // Преимущество на Ловкость (Скрытность), если в этот ход переместились не больше чем на половину скорости.
    { id: 'supreme-sneak', n: 'Высокая скрытность', en: 'Supreme Sneak', mods: [{ k: 'adv.skill-stealth', if: 'moved:half' }] },
    { id: 'use-magic-device', n: 'Использование магических предметов', en: 'Use Magic Device', mods: [{ k: 'x.anyitem', v: 1 }], note: 'требования класса, расы и уровня у волшебных вещей не действуют на вас' },
    {
      // В первом раунде боя два хода: на своей инициативе и на инициативе − 10; не если вы застигнуты врасплох.
      id: 'thiefs-reflexes', n: 'Воровские рефлексы', en: "Thief's Reflexes",
      // ход ведёт ядро: turn.start {second} (core/time.js secondWhy), кнопка «Второй ход» — в шторке хода на «Бое»
      note: 'только первый раунд боя: второй ход на инициативе − 10; не если застигнуты врасплох',
    },
  ],
};

/** @type {any} */
export const assassin = {
  id: 'assassin', n: 'Убийца', en: 'Assassin', book: 'phb', page: 97, cls: ROGUE,
  levels: { 3: ['assassin-tools', 'assassinate'], 9: ['infiltration-expertise'], 13: ['impostor'], 17: ['death-strike'] },
  feats: [
    { id: 'assassin-tools', n: 'Дополнительные владения', en: 'Bonus Proficiencies', mods: [{ k: 'prof.tool.disguise-kit' }, { k: 'prof.tool.poisoners-kit' }] },
    {
      // Преимущество на атаки по существу, которое ещё не сделало ход в этом бою; попадание по застигнутому врасплох — критическое.
      id: 'assassinate', n: 'Ликвидация', en: 'Assassinate',
      mods: [{ k: 'adv.attack', if: 'target:not-acted' }],
      acts: [{ id: 'assassinate-crit', n: 'Удар врасплох', cost: 'auto', when: 'my-hit', if: 'target:surprised', crit: true, note: 'попадание по застигнутому врасплох существу — критическое' }],
    },
    // Семь дней и 25 зм — ложная личность (история, занятие, связи); чужую взять нельзя.
    { id: 'infiltration-expertise', n: 'Мастер проникновения', en: 'Infiltration Expertise', note: 'семь дней и 25 зм на личность; в ней вам верят, пока нет явной причины усомниться; чужую личность взять нельзя' },
    {
      // Три часа изучения речи, почерка и манер — подражаете безошибочно; заподозрившему — преимущество на Харизму (Обман).
      id: 'impostor', n: 'Самозванец', en: 'Impostor',
      mods: [{ k: 'adv.skill-deception', if: 'vs:impostor' }],
      note: 'не меньше трёх часов изучения речи, почерка и манер человека',
    },
    {
      // Попали по застигнутому врасплох — спасбросок Телосложения (8 + Ловкость + бонус мастерства), провал — урон атаки удвоен.
      id: 'death-strike', n: 'Смертельный удар', en: 'Death Strike',
      acts: [{ id: 'death-strike', n: 'Смертельный удар', cost: 'auto', when: 'my-hit', if: 'target:surprised', save: { ab: 'con', dc: DEX_DC }, double: true, note: 'провал — урон этой атаки по цели вдвое больше' }],
    },
  ],
};

/** Школы Мистического ловкача: очарование и иллюзия. */
const AT_SCHOOLS = ['enchantment', 'illusion'];

/** @type {any} */
export const arcaneTrickster = {
  id: 'arcane-trickster', n: 'Мистический ловкач', en: 'Arcane Trickster', book: 'phb', page: 97, cls: ROGUE,
  cast: { ab: 'int', kind: 'known', slots: 'third', list: 'wizard', from: 3, ritual: false },
  levels: { 3: ['spellcasting-at', 'mage-hand-legerdemain'], 9: ['magical-ambush'], 13: ['versatile-trickster'], 17: ['spell-thief'] },
  feats: [
    {
      id: 'spellcasting-at', n: 'Использование заклинаний', en: 'Spellcasting',
      // «Волшебная рука» — сама, сверх выбранных заговоров
      spells: [{ id: 'mage-hand', how: 'known', cls: ROGUE }],
      choose: [
        { id: 'at-cantrips', n: 'Заговоры волшебника', from: { spells: { lists: ['wizard'], lvl: [0] } }, count: { 3: 2, 10: 1 } },
        // очарование и иллюзия: 2 на 3 уровне, дальше по одному на 4, 7, 10, 11, 13, 16, 19; замена — тоже очарование или иллюзия
        {
          id: 'at-spells', n: 'Заклинания волшебника (очарование, иллюзия)', from: { spells: { lists: ['wizard'], lvl: 'slot', school: AT_SCHOOLS } },
          count: { 3: 2, 4: 1, 7: 1, 10: 1, 11: 1, 13: 1, 16: 1, 19: 1 }, swap: 'level',
        },
        // любой школы: по одному на 3, 8, 14, 20; замена — тоже любой школы
        { id: 'at-spells-any', n: 'Заклинание волшебника любой школы', from: { spells: { lists: ['wizard'], lvl: 'slot' } }, count: { 3: 1, 8: 1, 14: 1, 20: 1 }, swap: 'level', swapWith: 'at-spells' },
      ],
    },
    {
      // Рука «Волшебной руки» может быть невидимой: положить предмет в чужой контейнер, достать из чужого, воровскими инструментами
      // на расстоянии вскрыть замок или обезвредить ловушку; незаметно — Ловкость (Ловкость рук) против Мудрости (Восприятие).
      // Управлять рукой — бонусным действием Хитрого действия.
      id: 'mage-hand-legerdemain', n: 'Улучшенная волшебная рука', en: 'Mage Hand Legerdemain',
      acts: [{ id: 'mage-hand-legerdemain', n: 'Управлять рукой', cost: 'bonus', note: 'рука невидима; положить или достать предмет у другого существа, вскрыть замок или обезвредить ловушку на расстоянии; незаметно — Ловкость рук против Восприятия' }],
    },
    // Вы спрятаны от существа, накладывая на него заклинание, — в этот ход у него помеха на спасброски от этого заклинания.
    { id: 'magical-ambush', n: 'Магическая засада', en: 'Magical Ambush', acts: [{ id: 'magical-ambush', n: 'Магическая засада', cost: 'free', when: 'cast', if: 'has:save', alter: [{ k: 'save.dis', v: 1 }], note: 'только если вы спрятаны от цели' }], note: 'спрятаны от цели, когда накладываете заклинание: её спасброски от него в этот ход с помехой' },
    {
      // Бонусным действием — существо в 5 футах от призрачной руки; до конца хода у вас преимущество на атаки по нему.
      id: 'versatile-trickster', n: 'Многогранный ловкач', en: 'Versatile Trickster',
      acts: [{ id: 'versatile-trickster', n: 'Отвлечь рукой', cost: 'bonus', if: 'turn:own', eff: { id: 'versatile-trickster', dur: 'special', end: 'turn-end', mods: [{ k: 'adv.attack', if: 'target:chosen' }] }, note: 'существо в 5 футах от «Волшебной руки»' }],
    },
    {
      // Сразу после того как существо наложило заклинание на вас или вы в его области — реакцией спасбросок его заклинательной
      // характеристикой против вашей Сл. Провал: на вас не действует, и, если круг 1+ и доступен вам, на 8 часов вы его знаете
      // и накладываете своими ячейками, а оно — не может. Раз до продолжительного отдыха.
      id: 'spell-thief', n: 'Вор заклинаний', en: 'Spell Thief',
      acts: [{ id: 'spell-thief', n: 'Вор заклинаний', cost: 'reaction', when: 'see-cast', use: { n: 1, on: 'long' }, save: { ab: ['int', 'wis', 'cha'], fail: 'заклинание на вас не действует, вы знаете его 8 часов' }, note: 'Сл — ваша Сл заклинаний; заклинание нацелено на вас или вы в области; спасбросок — заклинательной характеристикой существа; провал — заклинание на вас не действует, вы знаете его 8 часов (круг 1+, который вам доступен), существо его не может' }],
    },
  ],
};
