// Монах (Monk), «Книга игрока» 2014 (стр. 76–79), с необязательными умениями «Котла Таши» (стр. 48–49:
// Выбранное оружие, Атака, наделённая ци, Ускоренное исцеление, Фокусировка на цели).
// Внесено заново из правил (этап F, тред «Сделать класс монаха»). Сверка: английский оригинал PHB 2014
// (класс монаха в SRD 5.1; зеркало 5etools, class-monk.json, источники PHB и TCE). Русские названия сверены со страницами dnd.su.
// Тексты на экран пишет тред текстов; здесь только короткие имена и заметки для разработчика.
// Своих заклинаний у монаха нет; заклинания путей накладываются за ци действием со spell и ab: 'wis'.
// Проверка — tests/rules/monk.test.js.

import { MONK, UNARMORED, KI_DC, ki, LIGHT_ENOUGH } from './parts.js';
import { tools } from '../../../2014/items/tools.js';
import { DAMAGE } from '../../../../engine/format/dict.js';

const SKILLS_FROM = ['acrobatics', 'athletics', 'history', 'insight', 'religion', 'stealth'];

/** Один инструмент ремесленника или один музыкальный инструмент. */
const TOOLS_FROM = tools.filter((t) => t.kind === 'artisan' || t.kind === 'music').map((t) => t.id);

/** Выбранное оружие: простое или воинское, без «тяжёлого» и «особого». */
const DEDICATED = LIGHT_ENOUGH;

/** @type {any} */
export const monk = {
  id: MONK, n: 'Монах', en: 'Monk', book: 'phb', page: 76, srd: true,
  hd: 8,
  saves: ['str', 'dex'],
  // доспехов нет; простое оружие и короткие мечи; инструмент — выбором (умение monk-tool)
  prof: { armor: [], weapons: ['simple', 'shortsword'], tools: [] },
  // два навыка: Акробатика, Атлетика, История, Проницательность, Религия, Скрытность
  skills: { n: 2, from: SKILLS_FROM },
  // мультикласс: Ловкость 13 и Мудрость 13; вторым классом — простое оружие и короткие мечи
  multi: { need: { score: { dex: 13, wis: 13 } }, prof: { weapons: ['simple', 'shortsword'] } },
  equip: [
    { or: [[{ id: 'shortsword' }], [{ any: 'simple' }]] },
    { or: [[{ id: 'dungeoneers-pack' }], [{ id: 'explorers-pack' }]] },
    { id: 'dart', n: 10 },
  ],
  // вместо снаряжения класса и предыстории (у монаха без умножения на 10)
  gold: '5d4',
  // таблица «Монах» (PHB стр. 77): кость Боевых искусств, очки ци, прибавка Движения без доспехов
  cols: {
    martial: [4, 4, 4, 4, 6, 6, 6, 6, 6, 6, 8, 8, 8, 8, 8, 8, 10, 10, 10, 10],
    ki: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    move: [0, 10, 10, 10, 10, 15, 15, 15, 15, 20, 20, 20, 20, 25, 25, 25, 25, 30, 30, 30],
  },
  levels: {
    1: ['monk-unarmored-defense', 'martial-arts', 'monk-tool'],
    2: ['ki', 'unarmored-movement', 'dedicated-weapon'],
    3: ['monastic-tradition', 'deflect-missiles', 'ki-fueled-attack'],
    4: ['asi', 'slow-fall', 'quickened-healing'],
    5: ['monk-extra-attack', 'stunning-strike', 'focused-aim'],
    6: ['ki-empowered-strikes'],
    7: ['monk-evasion', 'stillness-of-mind'],
    8: ['asi'],
    9: ['unarmored-movement-improvement'],
    10: ['purity-of-body'],
    12: ['asi'],
    13: ['tongue-of-the-sun-and-moon'],
    14: ['diamond-soul'],
    15: ['timeless-body'],
    16: ['asi'],
    18: ['empty-body'],
    19: ['asi'],
    20: ['perfect-self'],
  },
  feats: [
    // Без доспеха и без щита КД = 10 + Ловкость + Мудрость.
    { id: 'monk-unarmored-defense', n: 'Защита без доспехов', en: 'Unarmored Defense', sole: 'unarmored-defense', mods: [{ k: 'ac.calc', v: '10 + mod.dex + mod.wis', if: UNARMORED }] },
    {
      // Без доспеха и щита, безоружный или только с оружием монаха: Ловкость вместо Силы, кость Боевых искусств вместо обычной
      // (ядро само проверяет, что в руках только оружие монаха); после действия Атака безоружным ударом или оружием монаха —
      // безоружный удар бонусным действием.
      id: 'martial-arts', n: 'Боевые искусства', en: 'Martial Arts',
      mods: [{ k: 'martial.die', v: 'col.martial', if: UNARMORED }, { k: 'x.martial', v: 'col.martial' }],
      acts: [{ id: 'martial-arts-strike', n: 'Удар Боевых искусств', cost: 'bonus', afterAct: 'attack', afterBy: { if: ['atk:unarmed', 'item:monk'], n: 'после безоружного удара или удара оружием монаха действием «Атака»' }, if: `turn:own & ${UNARMORED}`, grant: { n: 1, only: 'unarmed' }, note: 'безоружный удар, если в этот ход было действие Атака безоружным ударом или оружием монаха' }],
    },
    {
      // Один инструмент ремесленника или музыкальный инструмент (вторым классом — ничего).
      id: 'monk-tool', n: 'Инструмент монаха', en: 'Tool Proficiency',
      choose: [{ id: 'monk-tool-pick', n: 'Инструмент ремесленника или музыкальный инструмент', from: { tools: TOOLS_FROM }, count: 1, multi: 0 }],
    },
    {
      // Очки ци по колонке ki; возвращаются после короткого или продолжительного отдыха (30 минут медитации).
      // Знает три умения ци: Шквал ударов, Терпеливая оборона, Поступь ветра.
      id: 'ki', n: 'Ци', en: 'Ki',
      res: [{ id: 'ki', n: 'Очки ци', max: 'col.ki', on: 'short' }],
      // прибавка к Сл умений ци (пояс из драконьей кожи: x.ki_dc.add); своя величина 0
      mods: [{ k: 'x.ki_dc', v: 0 }],
      acts: [
        // сразу после действия Атака в свой ход: 1 ци — два безоружных удара бонусным действием
        { id: 'flurry-of-blows', n: 'Шквал ударов', cost: 'bonus', afterAct: 'attack', if: 'turn:own', pay: ki(1), rep: 2, grant: { n: 2, only: 'unarmed' }, note: 'сразу после действия Атака: два безоружных удара' },
        // 1 ци — Уклонение бонусным действием в свой ход
        { id: 'patient-defense', n: 'Терпеливая оборона', cost: 'bonus', if: 'turn:own', pay: ki(1), eff: { id: 'patient-defense', dur: '1 round', end: ['turn-start', 'incapacitated'], mods: [{ k: 'dis.attacked' }, { k: 'adv.save-dex' }] }, note: 'действие Уклонение: атаки по вам с помехой, если видите атакующего' },
        // 1 ци — Отход или Рывок бонусным действием, прыжок вдвое дальше в этот ход
        { id: 'step-of-the-wind-dash', n: 'Поступь ветра: рывок', cost: 'bonus', if: 'turn:own', pay: ki(1), eff: { id: 'step-of-the-wind-dash', dur: '1 round', end: 'turn-end', mods: [{ k: 'speed.dash', v: 1 }, { k: 'say.speed', v: 'прыжок в этот ход вдвое дальше' }] }, note: 'прыжок в этот ход вдвое дальше' },
        { id: 'step-of-the-wind-disengage', n: 'Поступь ветра: отход', cost: 'bonus', if: 'turn:own', pay: ki(1), eff: { id: 'step-of-the-wind-disengage', dur: '1 round', end: 'turn-end', mods: [{ k: 'say.speed', v: 'прыжок в этот ход вдвое дальше' }] }, note: 'перемещение не провоцирует атак до конца хода; прыжок в этот ход вдвое дальше' },
      ],
      note: `Сл спасброска от умений ци: ${KI_DC}`,
    },
    // Без доспеха и щита скорость больше по колонке move; с 9 уровня — по стенам и воде в свой ход (заметкой).
    { id: 'unarmored-movement', n: 'Движение без доспехов', en: 'Unarmored Movement', mods: [{ k: 'speed.walk.add', v: 'col.move', if: UNARMORED }] },
    {
      // «Котёл Таши»: после отдыха коснуться оружия (простое или воинское, без «тяжёлого» и «особого», с владением) —
      // оно оружие монаха, пока не выберете другое.
      id: 'dedicated-weapon', n: 'Выбранное оружие', en: 'Dedicated Weapon', book: 'tce', opt: 'tce',
      modes: [{ id: 'dedicated-weapon', n: 'Выбранное оружие', set: 'short', opts: DEDICATED.map((w) => ({ id: w.id, n: w.n })) }],
      mods: DEDICATED.map((w) => ({ k: `monk.weapon.${w.id}`, if: `mode:dedicated-weapon=${w.id}` })),
      note: 'выбирается после короткого или продолжительного отдыха; нужно владеть этим оружием',
    },
    { id: 'monastic-tradition', n: 'Монастырская традиция', en: 'Monastic Tradition', note: 'выбор подкласса на 3 уровне (LevelEntry.sub); умения традиции на 3, 6, 11, 17 уровнях' },
    {
      // Попали дальнобойной атакой оружием — реакцией урон меньше на 1к10 + Ловкость + уровень монаха. Уменьшили до 0 и снаряд
      // помещается в одну руку, рука свободна — поймали; тогда за 1 ци той же реакцией бросок им (20/60, с владением, оружие монаха).
      id: 'deflect-missiles', n: 'Отражение снарядов', en: 'Deflect Missiles',
      acts: [
        { id: 'deflect-missiles', n: 'Отражение снарядов', cost: 'reaction', if: 'atk:ranged & atk:weapon', when: 'hit', roll: '1d10 + mod.dex + clvl', less: 'roll', eff: { dur: '1 round', end: ['turn-start', 'turn-end', 'incapacitated'], onZero: true }, note: 'только от дальнобойной атаки оружием; урон меньше на выпавшее' },
        { id: 'deflect-missiles-throw', n: 'Бросок пойманного снаряда', cost: 'free', if: 'act:deflect-missiles', ends: 'deflect-missiles', pay: ki(1), atk: 'ranged-weapon', rng: [20, 60], dmg: [{ d: '1d(x.martial)', t: 'pierce' }], note: 'той же реакцией, если урон уменьшен до 0 и снаряд пойман; дальность 20/60, с владением, как оружие монаха' },
      ],
    },
    {
      // «Котёл Таши»: потратили ци частью действия в свой ход — до конца хода одна атака безоружным ударом или оружием монаха бонусным действием.
      id: 'ki-fueled-attack', n: 'Атака, наделённая ци', en: 'Ki-Fueled Attack', book: 'tce', opt: 'tce',
      acts: [{ id: 'ki-fueled-attack', n: 'Атака, наделённая ци', cost: 'bonus', if: 'turn:own', afterAct: 'ki', grant: { n: 1, only: 'monk' }, note: 'если в этот ход частью действия потрачено хотя бы 1 ци; безоружный удар или оружие монаха' }],
    },
    // Падаете — реакцией урон от падения меньше на 5 × уровень монаха.
    { id: 'slow-fall', n: 'Медленное падение', en: 'Slow Fall', acts: [{ id: 'slow-fall', n: 'Медленное падение', cost: 'reaction', when: 'fall', roll: '5 * clvl', less: 'roll', note: 'урон от падения меньше на это число' }] },
    {
      // «Котёл Таши»: действием, 2 ци — хиты: кость Боевых искусств + бонус мастерства.
      id: 'quickened-healing', n: 'Ускоренное исцеление', en: 'Quickened Healing', book: 'tce', opt: 'tce',
      acts: [{ id: 'quickened-healing', n: 'Ускоренное исцеление', cost: 'action', pay: ki(2), tgt: { self: 'only' }, heal: '1d(col.martial) + pb' }],
    },
    { id: 'monk-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }] },
    {
      // Попали рукопашной атакой оружием — 1 ци: спасбросок Телосложения или ошеломлён до конца вашего следующего хода.
      id: 'stunning-strike', n: 'Ошеломляющий удар', en: 'Stunning Strike',
      acts: [{ id: 'stunning-strike', n: 'Ошеломляющий удар', cost: 'free', when: 'my-hit', if: 'atk:melee & atk:weapon', pay: ki(1), save: { ab: 'con', dc: KI_DC }, cond: [{ id: 'stunned', dur: 'special' }], note: 'после попадания рукопашной атакой оружием (безоружный удар тоже); ошеломлён до конца вашего следующего хода' }],
    },
    {
      // «Котёл Таши»: промахнулись атакой — 1–3 ци, +2 к броску за каждое.
      id: 'focused-aim', n: 'Фокусировка на цели', en: 'Focused Aim', book: 'tce', opt: 'tce',
      acts: [{ id: 'focused-aim', n: 'Фокусировка на цели', cost: 'free', when: 'miss', pay: [{ res: 'ki', n: 'n', min: 1, max: 3 }], roll: '2 * n', hook: 'add-to-roll', note: '+2 к броску атаки за каждое потраченное ци' }],
    },
    // Безоружные удары магические — против сопротивления и иммунитета к немагическим атакам.
    { id: 'ki-empowered-strikes', n: 'Энергетические удары', en: 'Ki-Empowered Strikes', mods: [{ k: 'atk.magic', if: 'atk:unarmed' }] },
    {
      // Спасбросок Ловкости «при успехе половина»: успех — урона нет, провал — половина.
      id: 'monk-evasion', n: 'Увёртливость', en: 'Evasion',
      acts: [{ id: 'monk-evasion', n: 'Увёртливость', cost: 'auto', when: 'half-save', note: 'успех — урона нет, провал — половина' }],
    },
    {
      // Действием закончить на себе один эффект, который очаровывает или пугает.
      id: 'stillness-of-mind', n: 'Спокойствие разума', en: 'Stillness of Mind',
      acts: [{ id: 'stillness-of-mind', n: 'Спокойствие разума', cost: 'action', if: 'cond:charmed|frightened', tgt: { self: 'only' }, cure: ['charmed', 'frightened'], cureOne: true, note: 'кончается один эффект, который очаровывает или пугает' }],
    },
    { id: 'unarmored-movement-improvement', n: 'Движение без доспехов: стены и вода', en: 'Unarmored Movement improvement', note: 'без доспеха и щита в свой ход — по вертикальным поверхностям и по жидкости, не падая, пока движетесь' },
    // Иммунитет к болезням и яду.
    { id: 'purity-of-body', n: 'Чистота тела', en: 'Purity of Body', mods: [{ k: 'imm.poi' }, { k: 'cimm.poisoned' }, { k: 'immune.disease' }] },
    { id: 'tongue-of-the-sun-and-moon', n: 'Язык солнца и луны', en: 'Tongue of the Sun and Moon', mods: [{ k: 'say.talk', v: 'понимаете любую речь, и вас понимает каждый, кто знает хоть один язык' }], note: 'понимаете все устные языки; любое существо, знающее хоть один язык, понимает вас' },
    {
      // Владение всеми спасбросками, и от смерти тоже (Sage Advice Compendium); проваленный спасбросок — 1 ци, переброс, второй результат обязателен.
      id: 'diamond-soul', n: 'Алмазная душа', en: 'Diamond Soul',
      mods: [...['str', 'dex', 'con', 'int', 'wis', 'cha'].map((a) => ({ k: `save.prof.${a}` })), { k: 'save.death', v: 'pb' }],
      acts: [{ id: 'diamond-soul', n: 'Переброс спасброска', hook: 'reroll-fail', cost: 'free', when: 'fail-save', pay: ki(1), note: 'перебросить проваленный спасбросок; второй результат обязателен' }],
    },
    { id: 'timeless-body', n: 'Безвременное тело', en: 'Timeless Body', mods: [{ k: 'immune.aging' }], note: 'не дряхлеете от старости (умереть от неё можно); не нужны еда и вода' },
    {
      // Действием, 4 ци: невидимость на минуту и сопротивление всему урону, кроме силового поля.
      // 8 ци: «Проекция в астрал» без материальных компонентов, только на себя.
      id: 'empty-body', n: 'Пустое тело', en: 'Empty Body',
      acts: [
        {
          id: 'empty-body', n: 'Пустое тело', cost: 'action', pay: ki(4), tgt: { self: 'only' },
          eff: { id: 'empty-body', dur: '1 min', cond: ['invisible'], mods: Object.keys(DAMAGE).filter((t) => t !== 'force').map((t) => ({ k: `res.${t}` })) },
        },
        { id: 'empty-body-astral', n: 'Проекция в астрал', cost: '1 h', pay: ki(8), spell: 'astral-projection', ab: 'wis', note: 'без материальных компонентов; других существ взять нельзя' },
      ],
    },
    // На 20 уровне: бросаете инициативу, а ци не осталось — 4 ци возвращаются.
    { id: 'perfect-self', n: 'Совершенство', en: 'Perfect Self', mods: [{ k: 'back.ki.init-empty', v: 4 }] },
  ],
  sub: { n: 'Монастырская традиция', at: 3 },
};
