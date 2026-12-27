// Магические традиции из «Книги игрока» 2014: восемь школ (Ограждение, Вызов, Прорицание, Очарование, Воплощение,
// Иллюзия, Некромантия, Преобразование). Внесено заново из правил (этап F, волшебник).
// Сверка: английский оригинал PHB 2014 стр. 115–119 (зеркало 5etools, class-wizard.json, редакция classic; Воплощение — SRD 5.1).
// Русские названия сверены со страницами dnd.su.

import { DAMAGE } from '../../../../engine/format/dict.js';

const WIZARD = 'wizard';

/** Знаток школы: золото и время, чтобы переписать заклинание этой школы в книгу, вдвое меньше. @param {string} school @param {string} n @param {string} en */
const savant = (school, n, en) => ({ id: `${school}-savant`, n, en, mods: [{ k: `copy.half.${school}` }] });

/** @type {any} */
export const schoolOfAbjuration = {
  id: 'school-of-abjuration', n: 'Школа Ограждения', en: 'School of Abjuration', book: 'phb', page: 115, cls: WIZARD,
  levels: { 2: ['abjuration-savant', 'arcane-ward'], 6: ['projected-ward'], 10: ['improved-abjuration'], 14: ['spell-resistance'] },
  feats: [
    savant('abjuration', 'Знаток ограждения', 'Abjuration Savant'),
    {
      // Заклинание ограждения 1 круга и выше — можно создать защиту до продолжительного отдыха: хиты 2 × уровень волшебника + Интеллект.
      // Всё это ядро делает само (engine/core/ward.js), нажимать нечего.
      // Урон сначала берёт защита; на 0 хитов она не поглощает, но остаётся. Каждое заклинание ограждения 1+ круга: +2 хита за круг.
      id: 'arcane-ward', n: 'Магическая защита', en: 'Arcane Ward',
      res: [{ id: 'ward-hp', n: 'Хиты магической защиты', max: 'clvl * 2 + mod.int', on: 'long' }],
      acts: [
        { id: 'arcane-ward', n: 'Магическая защита', cost: 'auto', use: { n: 1, on: 'long' }, note: 'сама, вместе с заклинанием ограждения 1 круга и выше; держится до продолжительного отдыха' },
      ],
    },
    {
      // Реакцией: видимое существо в 30 футах получает урон — его берёт защита; остаток получает существо.
      id: 'projected-ward', n: 'Проекция защиты', en: 'Projected Ward',
      acts: [{ id: 'projected-ward', n: 'Проекция защиты', cost: 'reaction', when: 'ally-damage', range: 30, hook: 'arcane-ward', note: 'существо в 30 футах, которое вы видите; остаток урона получает оно' }],
    },
    // Заклинание ограждения с проверкой характеристики («Контрзаклинание», «Рассеивание магии»): + бонус мастерства к проверке
    { id: 'improved-abjuration', n: 'Улучшенное ограждение', en: 'Improved Abjuration',
      acts: [{ id: 'improved-abjuration', n: 'Проверка ограждения', cost: 'free', when: 'cast', if: 'spell:counterspell|dispel-magic', roll: '1d20 + mod.int + pb', note: 'проверка характеристики в заклинании ограждения (Контрзаклинание, Рассеивание магии): с вашим бонусом мастерства' }],
      note: 'к проверке характеристики в заклинании ограждения прибавляется бонус мастерства' },
    {
      // Преимущество на спасброски от заклинаний и сопротивление урону заклинаний
      id: 'spell-resistance', n: 'Сопротивление заклинаниям', en: 'Spell Resistance',
      mods: [{ k: 'adv.save', if: 'vs:spell' }, { k: 'res.all', if: 'vs:spell' }],
    },
  ],
};

/** @type {any} */
export const schoolOfConjuration = {
  id: 'school-of-conjuration', n: 'Школа Вызова', en: 'School of Conjuration', book: 'phb', page: 116, cls: WIZARD,
  levels: { 2: ['conjuration-savant', 'minor-conjuration'], 6: ['benign-transposition'], 10: ['focused-conjuration'], 14: ['durable-summons'] },
  feats: [
    savant('conjuration', 'Знаток вызова', 'Conjuration Savant'),
    {
      // Действием: неживой немагический предмет, виденный раньше, в руке или на земле в 10 футах; не больше 3 футов и 10 фунтов;
      // тусклый свет 5 футов; пропадает через час, при новом использовании, от урона или нанеся урон.
      id: 'minor-conjuration', n: 'Малый вызов', en: 'Minor Conjuration',
      acts: [{ id: 'minor-conjuration', n: 'Малый вызов', cost: 'action', range: 10, eff: { dur: '1 h' }, note: 'неживой предмет, который вы раньше видели, до 3 футов и 10 фунтов; пропадает через час, при новом вызове и если получит или нанесёт урон' }],
    },
    {
      // Действием: телепорт на 30 футов в видимое свободное место или обмен местами с согласным Маленьким или Средним существом.
      // Снова — после продолжительного отдыха или после заклинания вызова 1 круга и выше.
      id: 'benign-transposition', n: 'Безопасное перемещение', en: 'Benign Transposition',
      acts: [{ id: 'benign-transposition', n: 'Безопасное перемещение', cost: 'action', range: 30, tags: ['teleport'], use: { n: 1, on: 'long', cast: 'school:conjuration & lvl:1' }, note: 'возвращается и после заклинания вызова 1 круга и выше' }],
    },
    // Концентрацию на заклинании вызова урон не прерывает
    { id: 'focused-conjuration', n: 'Фокусированный вызов', en: 'Focused Conjuration', mods: [{ k: 'conc.keep', if: 'school:conjuration' }], note: 'концентрацию на заклинании вызова урон не прерывает' },
    // Существа, призванные или созданные заклинанием вызова, получают 30 временных хитов
    { id: 'durable-summons', n: 'Надёжный призыв', en: 'Durable Summons', note: 'призванное заклинанием вызова существо получает 30 временных хитов' },
  ],
};

/** @type {any} */
export const schoolOfDivination = {
  id: 'school-of-divination', n: 'Школа Прорицания', en: 'School of Divination', book: 'phb', page: 116, cls: WIZARD,
  levels: { 2: ['divination-savant', 'portent'], 6: ['expert-divination'], 10: ['the-third-eye'], 14: ['greater-portent'] },
  feats: [
    savant('divination', 'Знаток прорицания', 'Divination Savant'),
    {
      // После продолжительного отдыха — два к20 (три с 14 уровня); любой бросок атаки, спасбросок или проверку своего или
      // видимого существа можно до броска заменить одним из них, раз в ход. Неиспользованные пропадают с отдыхом.
      id: 'portent', n: 'Знамение', en: 'Portent',
      res: [{ id: 'portent', n: 'Знамения', max: 'step(clvl, 2:2, 14:3)', on: 'long' }],
      acts: [
        { id: 'portent-roll', n: 'Бросить знамения', cost: 'free', spot: 'window', when: 'rest-long', hook: 'portent', note: 'после продолжительного отдыха; прежние числа пропадают' },
        { id: 'portent', n: 'Знамение', cost: 'free', spot: 'window', when: 'other-roll', turnOnce: 'portent', hook: 'portent', note: 'до броска, раз в ход; бросок атаки, спасбросок или проверка — свои или видимого существа' },
        // своё знамение из левой шторки: выбранное число ждёт следующего своего к20 и встаёт вместо него
        { id: 'portent-self', n: 'Знамение', cost: 'free', spot: 'bar', turnOnce: 'portent', hook: 'portent', eff: { dur: 'inst', mods: [{ k: 'fate.d20' }] }, note: 'до своего броска: к20 следующей атаки, проверки или спасброска заменяется выбранным числом знамения' },
      ],
    },
    // Прорицание 2 круга и выше ячейкой — вернуть одну потраченную ячейку ниже круга заклинания и не выше 5 круга
    { id: 'expert-divination', n: 'Эксперт прорицания', en: 'Expert Divination', acts: [{ id: 'expert-divination', n: 'Эксперт прорицания', cost: 'free', when: 'cast', if: 'school:divination & lvl:2', hook: 'divination-slot', note: 'после прорицания 2 круга и выше ячейкой: вернуть потраченную ячейку ниже его круга, не выше 5' }] },
    {
      // Действием одно на выбор до недееспособности или отдыха: тёмное зрение 60 футов, видеть Эфирный план в 60 футах,
      // читать любой язык, видеть невидимое в 10 футах. Снова — после короткого или продолжительного отдыха.
      id: 'the-third-eye', n: 'Третий глаз', en: 'The Third Eye',
      acts: [{
        id: 'the-third-eye', n: 'Третий глаз', cost: 'action', use: { n: 1, on: 'short' },
        eff: { id: 'the-third-eye', dur: 'special', end: ['rest-short', 'rest-long', 'incapacitated'], ask: 'какое зрение?',
          pick: [
            { id: 'dark', n: 'Тёмное зрение 60 футов', mods: [{ k: 'sense.darkvision', v: 60 }] },
            { id: 'ethereal', n: 'Видеть Эфирный план в 60 футах' },
            { id: 'read', n: 'Читать любой язык' },
            { id: 'unseen', n: 'Видеть невидимое в 10 футах', mods: [{ k: 'sense.invisible', v: 10 }] },
          ],
        },
        note: 'одно на выбор: тёмное зрение 60 футов, эфирное зрение 60 футов, читать любой язык, видеть невидимое в 10 футах',
      }],
    },
    // Три к20 для Знамения вместо двух (формула ресурса portent)
    { id: 'greater-portent', n: 'Великое знамение', en: 'Greater Portent', lifts: ['portent'], note: 'знамений три' },
  ],
};

/** @type {any} */
export const schoolOfEnchantment = {
  id: 'school-of-enchantment', n: 'Школа Очарования', en: 'School of Enchantment', book: 'phb', page: 117, cls: WIZARD,
  levels: { 2: ['enchantment-savant', 'hypnotic-gaze'], 6: ['instinctive-charm'], 10: ['split-enchantment'], 14: ['alter-memories'] },
  feats: [
    savant('enchantment', 'Знаток очарования', 'Enchantment Savant'),
    {
      // Действием: существо в 5 футах, которое тебя видит или слышит, — спасбросок Мудрости, провал: очаровано до конца твоего
      // следующего хода, скорость 0, недееспособно. Каждый ход действием продлевать; кончается, если отошёл дальше 5 футов,
      // цель не видит и не слышит или получила урон. Потом (или после успеха) на неё снова — только после продолжительного отдыха.
      id: 'hypnotic-gaze', n: 'Гипнотический взгляд', en: 'Hypnotic Gaze',
      acts: [{ id: 'hypnotic-gaze', n: 'Гипнотический взгляд', cost: 'action', range: 5, tgt: { n: 1 }, save: { ab: 'wis' }, sameFoe: 'use', cond: [{ id: 'charmed', dur: 'next-turn-end' }, { id: 'incapacitated', dur: 'next-turn-end' }],
        eff: { dur: 'next-turn-end', end: 'incapacitated', foe: {}, acts: [{ id: 'hypnotic-gaze-hold', n: 'Удержать взгляд', cost: 'action', renews: true, note: 'действует ещё до конца вашего следующего хода; кончится, если вы дальше 5 футов, цель не видит и не слышит вас или получила урон' }] },
        note: 'цель видит или слышит вас; её скорость 0; продлить — действием каждый ход; на неё снова — после продолжительного отдыха' }],
    },
    {
      // Реакцией: видимое существо в 30 футах атакует тебя — спасбросок Мудрости, провал: атакует ближайшее другое существо.
      // Успех — на него больше нельзя до продолжительного отдыха. Не действует на тех, кого нельзя очаровать.
      id: 'instinctive-charm', n: 'Инстинктивное очарование', en: 'Instinctive Charm',
      acts: [{ id: 'instinctive-charm', n: 'Инстинктивное очарование', cost: 'reaction', when: 'attacked', range: 30, save: { ab: 'wis' }, sameFoe: 'save', tags: ['charmed'], note: 'до того, как известно, попал ли он; провал — атакует ближайшее к нему другое существо в дальности атаки; устоял — на него нельзя до продолжительного отдыха; кого нельзя очаровать, не действует' }],
    },
    // Очарование 1+ круга на одну цель — может взять вторую
    { id: 'split-enchantment', n: 'Усиленное очарование', en: 'Split Enchantment', mods: [{ k: 'spell.two', if: 'school:enchantment & lvl:1' }], note: 'заклинание очарования 1+ круга на одну цель — ещё одна цель' },
    {
      // Очарованное заклинанием существо может не знать об этом; действием раз до конца заклинания — спасбросок Интеллекта,
      // провал: забывает 1 + Харизма (не меньше 1) часов, не больше длительности заклинания.
      id: 'alter-memories', n: 'Ложные воспоминания', en: 'Alter Memories',
      acts: [{ id: 'alter-memories', n: 'Изменить память', cost: 'action', save: { ab: 'int' }, note: 'забывает часов: 1 + модификатор Харизмы (не меньше 1)' }],
    },
  ],
};

/** @type {any} */
export const schoolOfEvocation = {
  id: 'school-of-evocation', n: 'Школа Воплощения', en: 'School of Evocation', book: 'phb', page: 117, srd: true, cls: WIZARD,
  levels: { 2: ['evocation-savant', 'sculpt-spells'], 6: ['potent-cantrip'], 10: ['empowered-evocation'], 14: ['overchannel'] },
  feats: [
    savant('evocation', 'Знаток воплощения', 'Evocation Savant'),
    {
      // Воплощение, которое действует на видимых существ: 1 + круг заклинания из них сами преуспевают и не получают урона вместо половины
      id: 'sculpt-spells', n: 'Построение заклинаний', en: 'Sculpt Spells',
      acts: [{ id: 'sculpt-spells', n: 'Построение заклинаний', cost: 'free', when: 'cast', if: 'school:evocation & has:save', alter: [{ k: 'protect', v: '1 + slot' }], note: 'только заклинание воплощения; выбранные не получают урона, даже где был бы половинный' }],
    },
    // Заговор с уроном: преуспевший в спасброске получает половину урона, но без прочих эффектов
    { id: 'potent-cantrip', n: 'Мощный заговор', en: 'Potent Cantrip', mods: [{ k: 'save.half.cantrip' }], note: 'успешный спасбросок от вашего заговора — половина урона, без других эффектов' },
    {
      // + модификатор Интеллекта к одному броску урона заклинания воплощения волшебника
      id: 'empowered-evocation', n: 'Усиленное воплощение', en: 'Empowered Evocation',
      mods: [{ k: 'dmg.spell', v: 'mod.int', if: 'cls:wizard & school:evocation', once: 'cast' }],
    },
    {
      // Заклинание волшебника 1–5 круга с уроном — урон по максимуму. Первый раз до продолжительного отдыха без последствий;
      // дальше сразу после заклинания 2к12 некротической энергии за круг (+1к12 за круг каждый следующий раз), без сопротивления и иммунитета.
      id: 'overchannel', n: 'Перегрузка', en: 'Overchannel',
      acts: [{ id: 'overchannel', n: 'Перегрузка', cost: 'free', when: 'cast', if: 'has:dmg & lvl:1 & !lvl:6 & cls:wizard', use: { n: 1, on: 'long' }, hook: 'overchannel', alter: [{ k: 'dmg.max', v: 1 }], note: 'заклинание волшебника 1–5 круга с уроном; второй и дальше раз до продолжительного отдыха — некротический урон себе' }],
    },
  ],
};

/** @type {any} */
export const schoolOfIllusion = {
  id: 'school-of-illusion', n: 'Школа Иллюзии', en: 'School of Illusion', book: 'phb', page: 118, cls: WIZARD,
  levels: { 2: ['illusion-savant', 'improved-minor-illusion'], 6: ['malleable-illusions'], 10: ['illusory-self'], 14: ['illusory-reality'] },
  feats: [
    savant('illusion', 'Знаток иллюзии', 'Illusion Savant'),
    {
      // Заговор «Малая иллюзия» (не в счёт известных; если уже был — другой заговор волшебника); звук и образ одним накладыванием
      id: 'improved-minor-illusion', n: 'Улучшенная малая иллюзия', en: 'Improved Minor Illusion',
      spells: [{ id: 'minor-illusion', how: 'known' }],
      choose: [{ id: 'improved-minor-illusion-cantrip', n: 'Другой заговор вместо Малой иллюзии', have: 'spell.minor-illusion', from: { spells: { lists: ['wizard'], lvl: [0] } } }],
      note: 'если «Малая иллюзия» уже выучена — другой заговор волшебника; звук и образ сразу',
    },
    // Иллюзия длительностью от минуты, которую видишь: действием поменять её в пределах заклинания
    { id: 'malleable-illusions', n: 'Пластичные иллюзии', en: 'Malleable Illusions', acts: [{ id: 'malleable-illusions', n: 'Изменить иллюзию', cost: 'action', note: 'иллюзия длительностью от 1 минуты, которую вы видите: другая, но в пределах заклинания' }] },
    {
      // Реакцией, когда тебя атакуют: атака сама промахивается. Снова — после короткого или продолжительного отдыха.
      id: 'illusory-self', n: 'Собственная иллюзорность', en: 'Illusory Self',
      acts: [{ id: 'illusory-self', n: 'Собственная иллюзорность', cost: 'reaction', when: 'attacked', use: { n: 1, on: 'short' }, note: 'атака промахивается' }],
    },
    // Бонусным действием, пока идёт иллюзия 1+ круга: один неживой немагический предмет из неё на минуту настоящий; вредить не может
    { id: 'illusory-reality', n: 'Иллюзорная реальность', en: 'Illusory Reality', acts: [{ id: 'illusory-reality', n: 'Иллюзорная реальность', cost: 'bonus', eff: { dur: '1 min' }, note: 'пока идёт ваша иллюзия 1 круга и выше: один неживой немагический предмет из неё настоящий 1 минуту; не наносит урон и прямо не вредит' }] },
  ],
};

/** @type {any} */
export const schoolOfNecromancy = {
  id: 'school-of-necromancy', n: 'Школа Некромантии', en: 'School of Necromancy', book: 'phb', page: 118, cls: WIZARD,
  levels: { 2: ['grim-harvest', 'necromancy-savant'], 6: ['undead-thralls'], 10: ['inured-to-undeath'], 14: ['command-undead'] },
  feats: [
    {
      // Раз в ход: убил заклинанием 1+ круга — хиты 2 × круг (3 × круг, если некромантия); не за конструктов и нежить
      id: 'grim-harvest', n: 'Мрачная жатва', en: 'Grim Harvest',
      acts: [{ id: 'grim-harvest', n: 'Мрачная жатва', cost: 'free', when: 'cast-dmg', if: 'lvl:1 & target:slain', use: { n: 1, on: 'each-turn' }, hook: 'grim-harvest', note: 'хиты: 2 × круг заклинания (некромантия — 3 × круг); раз в ход, когда заклинание 1+ круга убило существо; не конструкт и не нежить' }],
    },
    savant('necromancy', 'Знаток некромантии', 'Necromancy Savant'),
    {
      // «Восставший труп» в книге; одна лишняя цель; созданная некромантией нежить: + уровень волшебника к хитам и бонус мастерства к урону оружием
      id: 'undead-thralls', n: 'Неживые рабы', en: 'Undead Thralls',
      spells: [{ id: 'animate-dead', how: 'book' }],
      note: '«Восставший труп» поднимает ещё одного; нежить: хиты + уровень волшебника, урон оружием + бонус мастерства',
    },
    // Сопротивление некротической энергии; максимум хитов не уменьшается
    { id: 'inured-to-undeath', n: 'Единение с не-жизнью', en: 'Inured to Undeath', mods: [{ k: 'res.necro' }, { k: 'hp.max.keep' }], note: 'максимум хитов нельзя уменьшить' },
    {
      // Действием: нежить в 60 футах — спасбросок Харизмы, провал: дружественна и слушается до следующего использования.
      // Интеллект 8+ — с преимуществом; 12+ — повторяет спасбросок каждый час.
      id: 'command-undead', n: 'Управление нежитью', en: 'Command Undead',
      acts: [{ id: 'command-undead', n: 'Управление нежитью', cost: 'action', range: 60, tgt: { n: 1 }, save: { ab: 'cha' }, sameFoe: 'ever', eff: { dur: 'special', foe: {} }, note: 'только нежить, которую вы видите: дружелюбна и слушается, пока вы не примените умение снова; Интеллект 8 и выше — спасается с преимуществом, 12 и выше — повторяет спасбросок каждый час; устояла — на неё больше нельзя никогда' }],
    },
  ],
};

/** Гений преобразования разрушает камень: четыре действия с общим использованием. */
const BREAK = ['master-transmuter', 'master-transmuter-panacea', 'master-transmuter-life', 'master-transmuter-youth'];
/** Камня нет до конца продолжительного отдыха. */
const GONE = { dur: 'special', end: 'rest-long' };
const STONE_DMG = ['acid', 'cold', 'fire', 'elec', 'snd'];
/** Свойство, выбранное при уровне, действует, пока его не сменили и камень цел. */
const STONE_WHOLE = `!act:${BREAK.join('|')}`;
const STONE_ON = `!act:transmuters-stone|${BREAK.join('|')}`;
/** Свойства философского камня преобразователя (одно на выбор; меняется после заклинания преобразования 1+ круга). */
const STONE = [
  { id: 'stone-darkvision', n: 'Тёмное зрение', mods: [{ k: 'sense.darkvision', v: 60, if: STONE_ON }] },
  { id: 'stone-speed', n: 'Скорость', mods: [{ k: 'speed.walk.add', v: 10, if: STONE_ON }], note: 'только без перегруза' },
  { id: 'stone-con-save', n: 'Спасброски Телосложения', mods: [{ k: 'save.prof.con', if: STONE_ON }] },
  {
    id: 'stone-resistance', n: 'Сопротивление', mods: [{ k: 'res.$stone-dmg', if: STONE_ON }],
    choose: [{ id: 'stone-dmg', n: 'Вид урона', from: { dmg: STONE_DMG } }],
  },
];

/** @type {any} */
export const schoolOfTransmutation = {
  id: 'school-of-transmutation', n: 'Школа Преобразования', en: 'School of Transmutation', book: 'phb', page: 119, cls: WIZARD,
  levels: { 2: ['minor-alchemy', 'transmutation-savant'], 6: ['transmuters-stone'], 10: ['shapechanger'], 14: ['master-transmuter'] },
  feats: [
    {
      // Предмет целиком из дерева, камня (не самоцвета), железа, меди или серебра — в другой из этих материалов; 1 кубический фут
      // за 10 минут; через час или при потере концентрации возвращается
      id: 'minor-alchemy', n: 'Малая алхимия', en: 'Minor Alchemy',
      acts: [{ id: 'minor-alchemy', n: 'Малая алхимия', cost: '10 min', eff: { dur: '1 h', conc: true }, note: 'предмет целиком из дерева, камня, железа, меди или серебра; 1 кубический фут за каждые 10 минут; держится 1 час или до потери концентрации' }],
    },
    savant('transmutation', 'Знаток преобразования', 'Transmutation Savant'),
    {
      // 8 часов: камень, который даёт владельцу одно свойство на выбор; новый камень — прежний гаснет.
      // Свойство камня при себе можно сменить после заклинания преобразования 1 круга и выше.
      id: 'transmuters-stone', n: 'Камень преобразования', en: "Transmuter's Stone",
      choose: [{ id: 'transmuters-stone', n: 'Свойство камня', from: { opts: STONE }, swap: 'level' }],
      acts: [{
        id: 'transmuters-stone', n: 'Сменить свойство камня', cost: 'free', when: 'cast', if: 'school:transmutation & lvl:1',
        eff: {
          id: 'transmuters-stone', dur: 'special', ask: 'Какое свойство теперь у камня?',
          pick: [
            { id: 'dark', n: 'Тёмное зрение 60 футов', mods: [{ k: 'sense.darkvision', v: 60, if: STONE_WHOLE }] },
            { id: 'speed', n: 'Скорость +10 футов', mods: [{ k: 'speed.walk.add', v: 10, if: STONE_WHOLE }] },
            { id: 'con', n: 'Спасброски Телосложения', mods: [{ k: 'save.prof.con', if: STONE_WHOLE }] },
            ...STONE_DMG.map((t) => ({ id: t, n: `Сопротивление: ${DAMAGE[t].toLowerCase()}`, mods: [{ k: `res.${t}`, if: STONE_WHOLE }] })),
          ],
        },
        note: 'накладывая заклинание преобразования 1 круга и выше, пока камень при вас',
      }],
      note: 'действует у того, у кого камень; сменить свойство можно, накладывая заклинание преобразования 1 круга и выше',
    },
    {
      // «Превращение» в книге; раз до короткого или продолжительного отдыха — без ячейки, только на себя, в зверя с ПО до 1
      id: 'shapechanger', n: 'Перевёртыш', en: 'Shapechanger',
      spells: [{ id: 'polymorph', how: 'book' }, { id: 'polymorph', how: 'innate', cls: WIZARD, use: { n: 1, on: 'short' }, self: true, cr: 1 }],
      note: 'без ячейки — только на себя и в зверя с показателем опасности не выше 1',
    },
    {
      // Действием разрушить камень (новый — после продолжительного отдыха): Большое превращение, Панацея,
      // Возвращение жизни («Оживление» без ячейки и книги), Возвращение молодости (−3к10 лет, не моложе 13)
      id: 'master-transmuter', n: 'Гений преобразования', en: 'Master Transmuter',
      acts: [
        { id: BREAK[0], n: 'Большое превращение', cost: 'action', use: { n: 1, on: 'long' }, eff: GONE, note: 'разрушает камень: немагический предмет до 5 футов за 10 минут становится другим того же размера и не дороже' },
        { id: BREAK[1], n: 'Панацея', cost: 'action', pay: [{ res: BREAK[0] }], range: 'touch', tgt: { n: 1, self: true }, heal: 'hp.max', healAll: true, cure: ['poisoned'], eff: GONE, note: 'разрушает камень: с существа уходят все проклятия, болезни и яды, хиты восстанавливаются полностью' },
        { id: BREAK[2], n: 'Возвращение жизни', cost: 'action', pay: [{ res: BREAK[0] }], range: 'touch', eff: GONE, note: 'разрушает камень: «Оживление» на существо, которого вы касаетесь, без ячейки и без книги заклинаний' },
        { id: BREAK[3], n: 'Возвращение молодости', cost: 'action', pay: [{ res: BREAK[0] }], range: 'touch', roll: '3d10', eff: GONE, note: 'разрушает камень: согласное существо моложе на столько лет, но не моложе 13; жизнь это не продлевает' },
      ],
    },
  ],
};

/** Школы «Книги игрока» по порядку книги. */
export const schoolsPhb = [schoolOfAbjuration, schoolOfConjuration, schoolOfDivination, schoolOfEnchantment, schoolOfEvocation, schoolOfIllusion, schoolOfNecromancy, schoolOfTransmutation];
