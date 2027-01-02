// Магические традиции других книг редакции 2014: Военная магия («Руководство Занатара», стр. 59),
// Песнь клинка и Орден писцов («Котёл Таши», стр. 76–77), Хронургия и Гравитургия («Руководство исследователя Уайлдмаунта», стр. 184–186).
// Внесено заново из правил (этап F, волшебник). Сверка: английский оригинал (зеркало 5etools, class-wizard.json, редакция classic).
// Песнь клинка впервые вышла в «Руководстве приключенца по Побережью Мечей»; здесь — переиздание «Котла Таши», как на dnd.su.
// Русские названия сверены со страницами dnd.su.

import { weapons } from '../../../2014/items/weapons.js';
const WIZARD = 'wizard';

/** После Магического отражения до конца своего следующего хода — только заговоры. */
const CANTRIPS = { dur: 'next-turn-end', mods: [{ k: 'only.cantrip' }] };
/** Песнь клинка звучит без среднего и тяжёлого доспеха и без щита. */
const SONG = 'armor:none|light & !shield';

/** @type {any} */
export const warMagic = {
  id: 'war-magic', n: 'Военная магия', en: 'War Magic', book: 'xge', page: 59, cls: WIZARD,
  levels: { 2: ['arcane-deflection', 'tactical-wit'], 6: ['power-surge'], 10: ['durable-magic'], 14: ['deflecting-shroud'] },
  feats: [
    {
      // Реакцией, когда по тебе попали или ты провалил спасбросок: +2 к КД против этой атаки или +4 к этому спасброску.
      // До конца следующего хода — только заговоры.
      id: 'arcane-deflection', n: 'Магическое отражение', en: 'Arcane Deflection',
      acts: [
        { id: 'arcane-deflection', n: 'Магическое отражение: КД', cost: 'reaction', when: 'hit', roll: '2', eff: CANTRIPS, note: '+2 к КД против этой атаки; до конца вашего следующего хода — только заговоры' },
        { id: 'arcane-deflection-save', n: 'Магическое отражение: спасбросок', cost: 'reaction', when: 'fail-save', roll: '4', hook: 'add-to-roll', eff: CANTRIPS, note: '+4 к этому спасброску; до конца вашего следующего хода — только заговоры' },
      ],
    },
    // + модификатор Интеллекта к инициативе
    { id: 'tactical-wit', n: 'Тактическая смекалка', en: 'Tactical Wit', mods: [{ k: 'init', v: 'max(0, mod.int)' }] },
    {
      // Запас всплесков: не больше Интеллекта (не меньше 1). После продолжительного отдыха — ровно один; короткий отдых без
      // всплесков — один. Успешные «Рассеивание магии» и «Контрзаклинание» дают по одному. Раз в ход, нанося урон заклинанием
      // волшебника, — потратить всплеск: + половина уровня волшебника урона силовым полем этой цели.
      id: 'power-surge', n: 'Всплеск мощи', en: 'Power Surge',
      res: [{ id: 'power-surge', n: 'Магические всплески', max: 'max(1, mod.int)', on: 'never', gain: true }],
      mods: [{ k: 'back.power-surge.long-set', v: 1 }, { k: 'back.power-surge.short-empty', v: 1 }],
      acts: [{ id: 'power-surge', n: 'Всплеск мощи', cost: 'free', when: 'cast-dmg', if: 'cls:wizard', pay: [{ res: 'power-surge' }], turnOnce: 'power-surge', hook: 'extra-dmg', dmg: [{ d: 'clvl / 2', t: 'force' }], note: 'раз в ход, урон заклинанием волшебника' },
        { id: 'power-surge-store', n: 'Поглотить всплеск', cost: 'free', when: 'cast', if: 'spell:dispel-magic|counterspell', hook: 'regain-one', note: 'когда Рассеивание магии или Контрзаклинание прервали заклинание: +1 всплеск' }],
      note: 'после продолжительного отдыха всплеск ровно один',
    },
    // Пока держишь концентрацию: +2 к КД и ко всем спасброскам
    { id: 'durable-magic', n: 'Стойкая магия', en: 'Durable Magic', mods: [{ k: 'ac', v: 2, if: 'conc' }, { k: 'save.all', v: 2, if: 'conc' }] },
    {
      // С Магическим отражением: до трёх видимых существ в 60 футах получают по половине уровня волшебника урона силовым полем
      id: 'deflecting-shroud', n: 'Отражающий покров', en: 'Deflecting Shroud', lifts: ['arcane-deflection'],
      acts: [{ id: 'deflecting-shroud', n: 'Отражающий покров', cost: 'free', when: ['hit', 'fail-save'], range: 60, tgt: { n: 3 }, dmg: [{ d: 'clvl / 2', t: 'force' }], note: 'вместе с Магическим отражением' }],
    },
  ],
};

/** Одноручное оружие ближнего боя: одно на выбор для «Обучения войне и песне». */
/** Русское имя оружия из данных снаряжения. @param {string} id */
const weaponName = (id) => weapons.find((w) => w.id === id)?.n || id;
const ONE_HANDED = ['club', 'dagger', 'handaxe', 'javelin', 'light-hammer', 'mace', 'quarterstaff', 'sickle', 'spear', 'battleaxe', 'flail', 'longsword', 'morningstar', 'rapier', 'scimitar', 'shortsword', 'trident', 'war-pick', 'warhammer', 'whip'];

/** @type {any} */
export const bladesinging = {
  id: 'bladesinging', n: 'Песнь клинка', en: 'Bladesinging', book: 'tce', page: 76, cls: WIZARD,
  levels: { 2: ['training-in-war-and-song', 'bladesong'], 6: ['bladesinger-extra-attack'], 10: ['song-of-defense'], 14: ['song-of-victory'] },
  feats: [
    {
      // Лёгкие доспехи, одно одноручное оружие ближнего боя на выбор, Выступление
      id: 'training-in-war-and-song', n: 'Тренировка войны и песни', en: 'Training in War and Song',
      mods: [{ k: 'prof.armor.light' }, { k: 'skill.prof.performance' }],
      choose: [{ id: 'bladesong-weapon', n: 'Оружие', from: { opts: ONE_HANDED.map((id) => ({ id: `bladesong-${id}`, n: weaponName(id), mods: [{ k: `prof.weapon.${id}` }] })) } }],
      note: 'Выступлением, если уже владеете, ничего не добавляется',
    },
    {
      // Бонусным действием на минуту, если нет среднего или тяжёлого доспеха и щита: + Интеллект к КД (не меньше 1),
      // скорость +10 футов, преимущество на Ловкость (Акробатика), + Интеллект (не меньше 1) к спасброскам концентрации.
      // Кончается от недееспособности, такого доспеха или щита, атаки оружием двумя руками; можно закончить когда угодно.
      // Раз — бонус мастерства до продолжительного отдыха.
      id: 'bladesong', n: 'Песнь клинка', en: 'Bladesong',
      acts: [{
        id: 'bladesong', n: 'Песнь клинка', cost: 'bonus', use: { n: 'pb', on: 'long' }, if: SONG,
        eff: {
          id: 'bladesong', dur: '1 min', end: ['incapacitated', 'don-bulk', 'attack-two-hands'],
          mods: [
            { k: 'ac', v: 'max(1, mod.int)', if: SONG },
            { k: 'speed.walk.add', v: 10, if: SONG },
            { k: 'adv.skill-acrobatics', if: SONG },
            { k: 'save.conc', v: 'max(1, mod.int)', if: SONG },
          ],
        },
        note: 'кончается от недееспособности, среднего или тяжёлого доспеха, щита, атаки оружием двумя руками',
      }],
    },
    // Две атаки действием Атака; одну можно заменить заговором
    { id: 'bladesinger-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }, { k: 'cantrip.attack' }], note: 'одну из атак можно заменить заговором' },
    {
      // Реакцией при уроне, пока идёт Песнь клинка: потратить ячейку — урон меньше на 5 × круг ячейки
      id: 'song-of-defense', n: 'Песнь защиты', en: 'Song of Defense',
      acts: [{ id: 'song-of-defense', n: 'Песнь защиты', cost: 'reaction', when: 'damage', if: 'act:bladesong', pay: [{ slot: 'any' }], less: '5 * slot', note: 'урон меньше на 5 × круг ячейки' }],
    },
    // Пока идёт Песнь клинка: + Интеллект (не меньше 1) к урону рукопашными атаками оружием
    { id: 'song-of-victory', n: 'Песнь победы', en: 'Song of Victory', lifts: ['bladesong'], mods: [{ k: 'dmg.melee-weapon', v: 'max(1, mod.int)', if: 'act:bladesong' }] },
  ],
};

/** @type {any} */
export const orderOfScribes = {
  id: 'order-of-scribes', n: 'Орден писцов', en: 'Order of Scribes', book: 'tce', page: 77, cls: WIZARD,
  levels: { 2: ['wizardly-quill', 'awakened-spellbook'], 6: ['manifest-mind'], 10: ['master-scrivener'], 14: ['one-with-the-word'] },
  feats: [
    {
      // Бонусным действием — Крошечное перо в свободной руке: пишет без чернил, стирает написанное бонусным действием в 5 футах;
      // переписать заклинание в книгу — 2 минуты за круг
      id: 'wizardly-quill', n: 'Волшебное перо', en: 'Wizardly Quill',
      acts: [{ id: 'wizardly-quill', n: 'Волшебное перо', cost: 'bonus', spot: 'window', note: 'переписать заклинание в книгу — 2 минуты за круг вместо 2 часов (золото то же)' }],
    },
    {
      // Пока держишь книгу: она — фокусировка; заклинание волшебника ячейкой может сменить вид урона на вид из другого заклинания
      // книги того же круга, что и ячейка; раз до продолжительного отдыха ритуал — за обычное время накладывания
      id: 'awakened-spellbook', n: 'Пробуждённая книга заклинаний', en: 'Awakened Spellbook',
      acts: [{ id: 'awakened-type', n: 'Другой вид урона', cost: 'free', when: 'cast', if: 'cls:wizard & lvl:1 & has:dmg', alter: [{ k: 'dmg.type', v: 'book' }], note: 'заклинание волшебника ячейкой: вид урона — из другого заклинания книги того же круга, что и ячейка' }, { id: 'awakened-ritual', n: 'Быстрый ритуал', cost: 'free', spot: 'window', use: { n: 1, on: 'long' }, note: 'ритуал за обычное время накладывания, без 10 минут' }],
      note: 'книга — фокусировка; вид урона можно сменить на вид из другого заклинания книги того же круга, что и ячейка',
    },
    {
      // Бонусным действием: дух книги — Крошечный призрачный предмет в 60 футах, тусклый свет 10 футов, слышит и видит,
      // тёмное зрение 60 футов. Заклинание волшебника в свой ход — можно как из его места: бонус мастерства раз до продолжительного
      // отдыха. Бонусным действием — сдвинуть на 30 футов. Снова — после продолжительного отдыха или за любую ячейку.
      id: 'manifest-mind', n: 'Пробуждение разума', en: 'Manifest Mind',
      acts: [
        { id: 'manifest-mind', n: 'Проявить разум', cost: 'bonus', range: 60, use: { n: 1, on: 'long' }, payAlt: [{ slot: 'any' }], eff: { dur: 'special', quit: 'bonus', acts: [{ id: 'manifest-mind-move', n: 'Сдвинуть дух книги', cost: 'bonus', range: 300, note: 'до 30 футов в свободное место, которое видите вы или он; сквозь существ, но не сквозь предметы' }] }, note: 'пропадает дальше 300 футов, от «Рассеивания магии», если книга уничтожена; отпустить — бонусным действием' },
        { id: 'manifest-mind-cast', n: 'Заклинание из места разума', cost: 'free', spot: 'window', when: 'cast', if: 'cls:wizard & act:manifest-mind', use: { n: 'pb', on: 'long' }, note: 'заклинание волшебника в свой ход — как из места духа книги' },
      ],
    },
    {
      // После продолжительного отдыха — волшебный свиток с заклинанием 1–2 круга из книги (время накладывания 1 действие),
      // на круг выше; читается действием, пропадает после накладывания или следующего продолжительного отдыха.
      // Свитки заклинаний по «Руководству мастера» — вдвое дешевле и быстрее с пером.
      id: 'master-scrivener', n: 'Мастер скриптория', en: 'Master Scrivener',
      choose: [{ id: 'scrivener-spell', n: 'Заклинание на свитке', from: { spells: { lists: ['wizard'], lvl: [1, 2], book: true, time: 'action' } }, count: { 10: 1 }, swap: 'act', use: { n: 1, on: 'long' }, up: 1 }],
      acts: [{ id: 'master-scrivener', n: 'Написать свиток', cost: 'free', when: 'rest-long', spot: 'window', use: { n: 1, on: 'long' }, hook: 'pick-spell', pick: 'scrivener-spell', note: 'в конце продолжительного отдыха: заклинание 1–2 круга из книги со временем 1 действие, на круг выше; прочитать его можно один раз без ячейки, оно стоит среди заклинаний; читаете только вы, действием; пропадает после накладывания или следующего продолжительного отдыха' }],
    },
    {
      // Пока книга при тебе: преимущество на Интеллект (Магия). Реакцией при уроне, пока дух книги проявлен: урон не приходит,
      // дух уходит; 3к6 — книга на время теряет заклинания суммой кругов не меньше выпавшего (не хватит — хиты 0);
      // вернутся после 1к6 продолжительных отдыхов. Раз до продолжительного отдыха.
      id: 'one-with-the-word', n: 'Единство со словом', en: 'One with the Word',
      mods: [{ k: 'adv.skill-arcana' }],
      acts: [{ id: 'one-with-the-word', n: 'Единство со словом', cost: 'reaction', spot: 'window', when: 'damage', if: 'act:manifest-mind', ends: 'manifest-mind', use: { n: 1, on: 'long' }, roll: '3d6', less: 'all', note: 'только когда дух книги проявлен; весь урон этого удара пропадает; книга теряет заклинания суммой кругов не меньше выпавшего' }],
    },
  ],
};

/**
 * Заклинания дунамантии (EGW, стр. 186): обеим традициям доступны по книге, поэтому входят в их список без правила стола;
 * остальным волшебникам и чародею они открыты как необязательные (listsOpt). Перечислены по кругам.
 */
const DUNAMANCY = [
  'sapping-sting', 'gift-of-alacrity', 'magnify-gravity', 'fortunes-favor', 'immovable-object', 'wristpocket', 'pulse-wave', 'gravity-sinkhole',
  'temporal-shunt', 'gravity-fissure', 'tether-essence', 'dark-star', 'reality-break', 'ravenous-void', 'time-ravage',
];
const dunamancy = DUNAMANCY.map((id) => ({ id, how: 'list', cls: WIZARD }));

/** @type {any} */
export const chronurgyMagic = {
  id: 'chronurgy-magic', n: 'Магия хронургии', en: 'Chronurgy Magic', book: 'egw', page: 184, cls: WIZARD,
  levels: { 2: ['chronal-shift', 'temporal-awareness'], 6: ['momentary-stasis'], 10: ['arcane-abeyance'], 14: ['convergent-future'] },
  feats: [
    {
      // Реакцией после броска атаки, проверки или спасброска (своего или видимого существа в 30 футах), увидев исход: перебросить,
      // берётся второй. Два раза до продолжительного отдыха.
      id: 'chronal-shift', n: 'Хроно-сдвиг', en: 'Chronal Shift',
      res: [{ id: 'chronal-shift', n: 'Хроно-сдвиг', max: 2, on: 'long' }],
      acts: [
        { id: 'chronal-shift', n: 'Хроно-сдвиг: чужой бросок', cost: 'reaction', when: ['other-roll', 'hit', 'ally-hit'], range: 30, pay: [{ res: 'chronal-shift' }], note: 'видимое существо бросает заново; после броска, зная исход; берётся второй бросок' },
        { id: 'chronal-shift-self', n: 'Хроно-сдвиг: свой бросок', cost: 'reaction', when: ['miss', 'fail-check', 'fail-save'], pay: [{ res: 'chronal-shift' }], hook: 'reroll-fail', note: 'к20 заново, берётся второй бросок' },
      ],
      spells: dunamancy,
      note: 'заклинания дунамантии («Руководство исследователя Уайлдмаунта») входят в ваш список: пятнадцать, от заговора до 9 круга',
    },
    // + модификатор Интеллекта к инициативе
    { id: 'temporal-awareness', n: 'Вневременная осведомлённость', en: 'Temporal Awareness', mods: [{ k: 'init', v: 'max(0, mod.int)' }] },
    {
      // Действием: Большое или меньшее видимое существо в 60 футах — спасбросок Телосложения, провал: недееспособно, скорость 0
      // до конца твоего следующего хода или пока не получит урон. Интеллект (не меньше 1) раз до продолжительного отдыха.
      id: 'momentary-stasis', n: 'Кратковременный стазис', en: 'Momentary Stasis',
      acts: [{ id: 'momentary-stasis', n: 'Кратковременный стазис', cost: 'action', range: 60, tgt: { n: 1 }, use: { n: 'max(1, mod.int)', on: 'long' }, save: { ab: 'con' }, cond: [{ id: 'incapacitated', dur: 'next-turn-end' }], note: 'Большое или меньше; скорость 0; кончается от урона' }],
    },
    {
      // Заклинание ячейкой до 4 круга — сжать в серую бусину на час (КД 15, 1 хит); держащий её действием выпускает заклинание
      // с твоими Сл и бонусом атаки. Раз до короткого или продолжительного отдыха.
      id: 'arcane-abeyance', n: 'Сжатие магии', en: 'Arcane Abeyance',
      acts: [{ id: 'arcane-abeyance', n: 'Сжатие магии', cost: 'free', when: 'cast', if: 'lvl:1 & !lvl:5', use: { n: 1, on: 'short' }, hook: 'bead', alter: [{ k: 'bead' }], eff: { dur: '1 h' }, note: 'ячейка 4 круга и ниже; бусина держится 1 час' }],
    },
    {
      // Реакцией на бросок атаки, проверку или спасбросок (свой или видимого существа в 60 футах): кубик не считается,
      // выпало ровно сколько нужно для успеха или на одно меньше. Ступень истощения, снимается только продолжительным отдыхом.
      id: 'convergent-future', n: 'Вероятное будущее', en: 'Convergent Future',
      acts: [{ id: 'convergent-future', n: 'Вероятное будущее', cost: 'reaction', when: ['other-roll', 'hit', 'ally-hit', 'check-or-save'], range: 60, exh: 1, note: 'к броску любого видимого существа и к своему: успех ровно впритык или провал на 1; ступень истощения снимает только продолжительный отдых' }],
    },
  ],
};

/** @type {any} */
export const graviturgyMagic = {
  id: 'graviturgy-magic', n: 'Магия гравитургии', en: 'Graviturgy Magic', book: 'egw', page: 185, cls: WIZARD,
  levels: { 2: ['adjust-density'], 6: ['gravity-well'], 10: ['violent-attraction'], 14: ['event-horizon'] },
  feats: [
    {
      // Действием: вес Большого или меньшего (с 10 уровня — Огромного) видимого существа или предмета в 30 футах вдвое меньше
      // или больше на минуту, концентрация. Легче: скорость +10, прыжок вдвое, помеха на проверки и спасброски Силы.
      // Тяжелее: скорость −10, преимущество на проверки и спасброски Силы.
      id: 'adjust-density', n: 'Управление тяжестью', en: 'Adjust Density',
      acts: [{ id: 'adjust-density', n: 'Управление тяжестью', cost: 'action', range: 30, tgt: { n: 1, self: true },
        eff: {
          id: 'adjust-density', dur: '1 min', conc: true, ask: 'легче или тяжелее?',
          pick: [
            { id: 'light', n: 'Легче', mods: [{ k: 'speed.walk.add', v: 10 }, { k: 'say.speed', v: 'прыжок вдвое дальше' }, { k: 'dis.check-str' }, { k: 'dis.save-str' }] },
            { id: 'heavy', n: 'Тяжелее', mods: [{ k: 'speed.walk.add', v: -10 }, { k: 'adv.check-str' }, { k: 'adv.save-str' }] },
          ],
        },
        note: 'легче: прыжок вдвое дальше. Большое или меньше (Огромное с 10 уровня)' }],
      spells: dunamancy,
      note: 'заклинания дунамантии («Руководство исследователя Уайлдмаунта») входят в ваш список: пятнадцать, от заговора до 9 круга',
    },
    // Заклинание на существо: сдвинуть его на 5 футов, если оно согласно, по нему попала атака заклинания или оно провалило спасбросок
    { id: 'gravity-well', n: 'Гравитационный колодец', en: 'Gravity Well', mods: [{ k: 'say.spell', v: 'попали, цель провалила спасбросок или согласна — можно сдвинуть её на 5 футов' }], note: 'после заклинания на существо (согласное, попали атакой или провалило спасбросок) — сдвинуть его на 5 футов в свободное место' },
    {
      // Реакцией: видимое существо в 60 футах попало атакой оружием — цель получает ещё 1к10 урона вида оружия;
      // или существо в 60 футах получает урон от падения — ещё 2к10. Интеллект (не меньше 1) раз до продолжительного отдыха.
      id: 'violent-attraction', n: 'Агрессивное притяжение', en: 'Violent Attraction',
      acts: [{ id: 'violent-attraction', n: 'Агрессивное притяжение', cost: 'reaction', when: 'ally-hit', range: 60, use: { n: 'max(1, mod.int)', on: 'long' }, dmg: [{ d: '1d10', t: 'weapon' }], note: 'видимое существо в 60 футах попало атакой оружием: её урон больше' },
        { id: 'violent-attraction-fall', n: 'Агрессивное притяжение: падение', cost: 'reaction', when: 'fall', pay: [{ res: 'violent-attraction' }], range: 60, dmg: [{ d: '2d10', t: 'blunt' }], note: 'видимое существо в 60 футах получает урон от падения: он больше' }],
    },
    {
      // Действием на минуту, концентрация: враг начинает ход в 30 футах — спасбросок Силы, провал: 2к10 урона силовым полем
      // и скорость 0 до начала его следующего хода; успех: половина урона, каждый фут стоит 2 лишних. Снова — после
      // продолжительного отдыха или за ячейку 3 круга и выше.
      id: 'event-horizon', n: 'Горизонт событий', en: 'Event Horizon',
      acts: [{
        id: 'event-horizon', n: 'Горизонт событий', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ slot: 3 }],
        range: 'self', area: { shape: 'emanation', size: 30 },
        eff: {
          id: 'event-horizon', dur: '1 min', conc: true,
          acts: [{ id: 'event-horizon-pull', n: 'Горизонт событий: враг начал ход', cost: 'free', save: { ab: 'str', half: true }, dmg: [{ d: '2d10', t: 'force' }], note: 'враг начинает ход в 30 футах; провал — скорость 0 до начала его следующего хода; успех — половина урона, перемещение втрое дороже' }],
        },
        note: 'каждый враг, начинающий ход в 30 футах; провал — скорость 0; успех — половина урона, перемещение втрое дороже',
      }],
    },
  ],
};

/** Традиции «Руководства Занатара», «Котла Таши», «Руководства исследователя Уайлдмаунта» по порядку книг. */
export const traditionsOther = [warMagic, bladesinging, orderOfScribes, chronurgyMagic, graviturgyMagic];
