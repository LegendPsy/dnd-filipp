// Специализации изобретателя, «Котёл Таши» 2014 (стр. 14–19): Алхимик, Бронник, Артиллерист, Боевой кузнец.
// Алхимик, Артиллерист и Боевой кузнец впервые вышли в «Эберроне: Восстание после Последней войны»; берём правленую версию «Котла Таши».
// Внесено заново из правил (этап F, тред «Сделать класс изобретателя»). Сверка: английский оригинал (зеркало 5etools, class-artificer.json).
// Русские названия сверены со страницами dnd.su.

import { ARTIFICER, specialistSpells } from './parts.js';
import { level2 } from '../../spells/level2.js';

/** Интеллект, не меньше 1 (Реставрирующие реагенты, Магическая встряска). */
const INT1 = 'max(1, mod.int)';
/** Инструменты алхимика с собой. */
const SUPPLIES = 'bag:alchemists-supplies';
/** Раз до продолжительного отдыха. */
const LONG1 = { n: 1, on: 'long' };
/** Этими инструментами герой уже владел: другой набор ремесленника. @param {string} id @param {string} have */
const otherTool = (id, have) => ({ id, n: 'Другой набор инструментов', have, from: { tools: 'artisan' } });

/** Таблица «Экспериментальный эликсир» (к6): что можно выпить. Пока эликсир в запасе, у него своя кнопка; выпили — ушла. */
const elixir = (/** @type {string} */ id, /** @type {string} */ n, /** @type {any} */ x, /** @type {string} */ note) => ({ id: `elixir-${id}`, n: `Эликсир: ${n}`, spot: 'window', cost: 'action', range: 'touch', tgt: { n: 1, self: true }, ...x, thp: 'max(1, 2d6 + mod.int)', thpBy: 'restorative-reagents', note });
const elixirEff = (/** @type {string} */ id, /** @type {string} */ dur, /** @type {any[]} */ mods) => ({ eff: { id: `elixir-${id}`, dur, mods } });
/** Эликсир превращения действует как «Смена обличья»: те же три варианта, менять их можно действием. */
const SHAPES = level2.find((/** @type {any} */ s) => s.id === 'alter-self').eff.pick;
const ELIXIRS = [
  elixir('healing', 'лечение', { heal: '2d4 + mod.int' }, 'выпивший восстанавливает 2к4 + ваш Интеллект хитов'),
  elixir('swiftness', 'быстрота', elixirEff('swiftness', '1 h', [{ k: 'speed.walk.add', v: 10 }]), 'скорость ходьбы выпившего +10 футов на час'),
  elixir('resilience', 'стойкость', elixirEff('resilience', '10 min', [{ k: 'ac', v: 1 }]), 'выпившему +1 к КД на 10 минут'),
  elixir('boldness', 'смелость', elixirEff('boldness', '1 min', [{ k: 'atk.all', v: '1d4' }, { k: 'save.all', v: '1d4' }]), 'минуту выпивший прибавляет 1к4 к каждой атаке и спасброску'),
  elixir('flight', 'полёт', elixirEff('flight', '10 min', [{ k: 'speed.fly', v: 10 }]), 'скорость полёта выпившего 10 футов на 10 минут'),
  elixir('transformation', 'превращение', { eff: { id: 'elixir-transformation', dur: '10 min', pick: SHAPES, acts: [{ id: 'elixir-transformation-again', n: 'Сменить облик', cost: 'action', reway: true, bearer: true, note: 'другой из трёх вариантов вместо нынешнего' }] } }, 'на 10 минут тело выпившего меняется, как от «Смены обличья»; вариант выбирает он'),
];

/** @type {any} */
export const alchemist = {
  id: 'alchemist', n: 'Алхимик', en: 'Alchemist', book: 'tce', page: 14, cls: ARTIFICER,
  levels: { 3: ['alchemist-tools', 'alchemist-spells', 'experimental-elixir'], 5: ['alchemical-savant'], 9: ['restorative-reagents'], 15: ['chemical-mastery'] },
  feats: [
    { id: 'alchemist-tools', n: 'Владение инструментами', en: 'Tool Proficiency', mods: [{ k: 'prof.tool.alchemists-supplies' }], choose: [otherTool('alchemist-tools-other', 'tool.alchemists-supplies')], note: 'если уже владеете инструментами алхимика — другой набор инструментов ремесленника на выбор' },
    { id: 'alchemist-spells', n: 'Заклинания алхимика', en: 'Alchemist Spells', spells: specialistSpells([['healing-word', 'ray-of-sickness'], ['flaming-sphere', 'melfs-acid-arrow'], ['gaseous-form', 'mass-healing-word'], ['blight', 'death-ward'], ['cloudkill', 'raise-dead']]) },
    {
      // После продолжительного отдыха эликсир в пустой фляге (нужны инструменты алхимика при себе): к6 по таблице; с 6 уровня два, с 15 — три,
      // каждый бросается отдельно. Ещё — действием за ячейку 1 круга и выше, тогда эффект выбираете. Держится, пока не выпит или до конца следующего продолжительного отдыха.
      id: 'experimental-elixir', n: 'Экспериментальный эликсир', en: 'Experimental Elixir',
      acts: [
        {
          id: 'experimental-elixir', n: 'Экспериментальный эликсир', spot: 'bar', cost: 'free', when: 'rest-long', roll: '1d6', use: { n: 'step(clvl, 3:1, 6:2, 15:3)', on: 'long' },
          table: ELIXIRS.map((x, k) => [k + 1, k + 1, x.n, x.id]),
          eff: { id: 'experimental-elixir', dur: 'special', end: 'rest-long', rows: 'stock', acts: ELIXIRS },
          note: 'после продолжительного отдыха: каждый эликсир бросается отдельно; нужны инструменты алхимика и пустая фляга',
        },
        { id: 'experimental-elixir-slot', n: 'Эликсир за ячейку', spot: 'window', cost: 'action', pay: [{ slot: 1 }], redo: { act: 'experimental-elixir', pick: true }, note: 'эффект выбираете сами; нужна пустая фляга' },
      ],
      note: 'выпить или влить недееспособному — действием; эликсир держится до конца вашего следующего продолжительного отдыха',
    },
    {
      // Заклинание через инструменты алхимика: + Интеллект (не меньше 1) к одному броску лечения или урона кислотой, огнём, некротической энергией или ядом.
      id: 'alchemical-savant', n: 'Учёный алхимик', en: 'Alchemical Savant',
      mods: [
        // инструменты алхимика при себе — заклинания изобретателя идут через них; нет — спросит лоток
        { k: 'heal.spell', v: INT1, if: `${SUPPLIES} & cls:artificer`, once: 'cast' },
        { k: 'dmg.spell', v: INT1, if: `${SUPPLIES} & cls:artificer & type:acid|fire|necro|poi`, once: 'cast' },
        { k: 'heal.spell', v: INT1, if: `!${SUPPLIES} & item:alchemist`, once: 'cast' },
        { k: 'dmg.spell', v: INT1, if: `!${SUPPLIES} & item:alchemist & type:acid|fire|necro|poi`, once: 'cast' },
      ],
      note: 'только к одному броску заклинания: лечению или урону',
    },
    {
      // Выпивший ваш эликсир получает 2к6 + Интеллект (не меньше 1) временных хитов. «Малое восстановление» без ячейки и подготовки,
      // через инструменты алхимика, Интеллект раз (не меньше 1) до продолжительного отдыха.
      id: 'restorative-reagents', n: 'Восстанавливающие реагенты', en: 'Restorative Reagents', lifts: ['experimental-elixir'],
      spells: [{ id: 'lesser-restoration', how: 'innate', cls: ARTIFICER, use: { n: INT1, on: 'long' } }],
      note: 'каждый ваш эликсир ещё даёт выпившему временные хиты: они бросаются сами вместе с ним; «Малое восстановление» этим умением — только через инструменты алхимика',
    },
    {
      // Сопротивление кислоте и яду, иммунитет к отравлению. «Высшее восстановление» и «Исцеление» без ячейки, подготовки и материальных
      // компонентов через инструменты алхимика — каждое раз до продолжительного отдыха.
      id: 'chemical-mastery', n: 'Химическое мастерство', en: 'Chemical Mastery',
      mods: [{ k: 'res.acid' }, { k: 'res.poi' }, { k: 'cimm.poisoned' }],
      spells: [
        { id: 'greater-restoration', how: 'innate', cls: ARTIFICER, use: LONG1, alter: [{ k: 'comp', v: 'ME' }] },
        { id: 'heal', how: 'innate', cls: ARTIFICER, use: LONG1 },
      ],
      note: 'оба заклинания этим умением — без материальных компонентов, через инструменты алхимика',
    },
  ],
};

/** Модель мистического доспеха: всё, что она даёт, работает, только пока он на вас. */
const GUARDIAN = 'mode:armor-model=guardian & act:arcane-armor';
const INFILTRATOR = 'mode:armor-model=infiltrator & act:arcane-armor';

/** @type {any} */
export const armorer = {
  id: 'armorer', n: 'Бронник', en: 'Armorer', book: 'tce', page: 15, cls: ARTIFICER,
  levels: { 3: ['armorer-tools', 'armorer-spells', 'arcane-armor', 'armor-model'], 5: ['armorer-extra-attack'], 9: ['armor-modifications'], 15: ['perfected-armor'] },
  feats: [
    { id: 'armorer-tools', n: 'Владение инструментами', en: 'Tools of the Trade', mods: [{ k: 'prof.armor.heavy' }, { k: 'prof.tool.smiths-tools' }], choose: [otherTool('armorer-tools-other', 'tool.smiths-tools')], note: 'если уже владеете инструментами кузнеца — другой набор инструментов ремесленника на выбор' },
    { id: 'armorer-spells', n: 'Заклинания бронника', en: 'Armorer Spells', spells: specialistSpells([['magic-missile', 'thunderwave'], ['mirror-image', 'shatter'], ['hypnotic-pattern', 'lightning-bolt'], ['fire-shield', 'greater-invisibility'], ['passwall', 'wall-of-force']]) },
    {
      // Действием с инструментами кузнеца в руке надетый доспех становится магическим: без требования Силы, фокусировка заклинаний изобретателя,
      // не снять против воли, закрывает всё тело (шлем — бонусным действием), заменяет конечности; снять или надеть — действием.
      id: 'arcane-armor', n: 'Мистический доспех', en: 'Arcane Armor',
      acts: [{ id: 'arcane-armor', n: 'Мистический доспех', spot: 'bar', cost: 'action', range: 'self', eff: { id: 'arcane-armor', dur: 'disp', suit: true, mods: [{ k: 'armor.str.none' }] }, note: 'нужны инструменты кузнеца в руке; доспех остаётся магическим, пока не наденете другой или не умрёте' }],
      note: 'без требования Силы; фокусировка заклинаний изобретателя; не снимается против воли; шлем убрать или выдвинуть — бонусным действием; снять или надеть — действием',
    },
    {
      // Модель доспеха — Страж или Лазутчик; меняется после короткого или продолжительного отдыха с инструментами кузнеца. Оружие модели — Интеллект к атаке и урону.
      id: 'armor-model', n: 'Модель доспеха', en: 'Armor Model',
      modes: [{ id: 'armor-model', n: 'Модель доспеха', set: 'short', opts: [{ id: 'guardian', n: 'Страж' }, { id: 'infiltrator', n: 'Лазутчик' }] }],
      res: [{ id: 'defensive-field', n: 'Защитное поле', max: 'pb', on: 'long' }],
      mods: [
        // Лазутчик: +5 футов ходьбы, преимущество на Скрытность
        { k: 'speed.walk.add', v: 5, if: INFILTRATOR },
        { k: 'adv.skill-stealth', if: INFILTRATOR },
        // слова мастеру после «Попал»
        { k: 'say.dmg', v: 'до начала вашего следующего хода эта цель атакует с помехой всех, кроме вас', if: 'with:thunder-gauntlets' },
      ],
      acts: [
        // Страж: рукавицы — простое рукопашное оружие (рука пуста), 1к8 звуком; попавший до начала вашего хода с помехой атакует не вас
        { id: 'thunder-gauntlets', n: 'Громовые перчатки', part: 'weapon', cost: 'action', if: GUARDIAN, atk: 'melee-weapon', reach: 5, hit: 'pb + mod.int', dmg: [{ d: '1d8 + mod.int', t: 'snd' }], note: 'рука ничего не держит; попавший до начала вашего следующего хода атакует с помехой всех, кроме вас; можно и как атака действия Атака' },
        // Страж: бонусным действием временные хиты = уровень изобретателя (заменяют прежние); бонус мастерства раз до продолжительного отдыха
        { id: 'defensive-field', n: 'Защитное поле', cost: 'bonus', if: GUARDIAN, pay: [{ res: 'defensive-field' }], tgt: { self: 'only' }, thp: 'clvl', thpSwap: true, note: 'заменяют прежние временные хиты; пропадают, если снимете доспех' },
        // Лазутчик: узел молний — простое дальнобойное оружие 90/300, 1к6 электричеством; раз в свой ход по попавшему ещё 1к6
        { id: 'lightning-launcher', n: 'Метатель молний', part: 'weapon', cost: 'action', if: INFILTRATOR, atk: 'ranged-weapon', range: 90, hit: 'pb + mod.int', dmg: [{ d: '1d6 + mod.int', t: 'elec' }], note: 'дальность 90/300; можно и как атака действия Атака' },
        { id: 'lightning-launcher-extra', n: 'Метатель молний: ещё разряд', cost: 'free', when: 'my-hit', if: `${INFILTRATOR} & turn:own & with:lightning-launcher`, turnOnce: 'lightning-launcher-extra', dmg: [{ d: '1d6', t: 'elec' }], note: 'раз в свой ход, когда попали молниемётом' },
      ],
      note: 'модель меняют после короткого или продолжительного отдыха, с инструментами кузнеца в руке; всё — пока на вас мистический доспех',
    },
    { id: 'armorer-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }] },
    {
      // Доспех — четыре вещи для вливаний: нагрудник, сапоги, шлем, оружие модели. Вещей с вливанием на 2 больше, но лишние — только части доспеха.
      id: 'armor-modifications', n: 'Модификации доспеха', en: 'Armor Modifications',
      mods: [{ k: 'x.armor_infusions', v: 2 }],
      note: 'две лишние вещи с вливанием — только части мистического доспеха; вливания переходят при смене модели',
    },
    {
      // Страж: существо до Огромного в 30 футах заканчивает ход — реакцией спасбросок Силы, провал — притянуть до 25 футов; оказалось в 5 футах —
      // рукопашная атака оружием той же реакцией; бонус мастерства раз до продолжительного отдыха.
      // Лазутчик: получивший урон молниемёта светится до начала вашего хода: тусклый свет 5 футов, помеха на атаки по вам, следующая атака по нему с преимуществом
      // и при попадании ещё 1к6 электричеством.
      id: 'perfected-armor', n: 'Идеальная броня', en: 'Perfected Armor',
      acts: [
        { id: 'perfected-guardian-pull', n: 'Притяжение стража', cost: 'reaction', when: 'end-turn-near', if: GUARDIAN, use: { n: 'pb', on: 'long' }, range: 30, tgt: { n: 1 }, save: { ab: 'str' }, grant: { n: 1, only: 'melee-weapon' }, note: 'существо Огромное и меньше; провал — притянуть до 25 футов; оказалось в 5 футах — рукопашная атака оружием этой же реакцией' },
        { id: 'perfected-infiltrator-glimmer', n: 'Мерцание лазутчика', cost: 'free', when: 'my-hit', if: `${INFILTRATOR} & with:lightning-launcher`, tgt: { n: 1 }, eff: { id: 'perfected-infiltrator-glimmer', dur: '1 round', end: 'turn-start', foe: {}, foeAdv: true, once: true, acts: [{ id: 'perfected-infiltrator-glimmer-hit', n: 'Мерцание: ещё разряд', cost: 'free', when: 'my-hit', if: 'foe:perfected-infiltrator-glimmer', next: true, dmg: [{ d: '1d6', t: 'elec' }], note: 'следующая атака по светящемуся: ещё 1к6 электричеством' }] }, note: 'до начала вашего хода цель светится: по вам она атакует с помехой, следующая атака по ней (ваша или союзника) с преимуществом и при попадании ещё 1к6 электричеством' },
      ],
    },
  ],
};

/** Урон пушки: 2к8, с 9 уровня (Взрывоопасная пушка) 3к8. */
const CANNON_DIE = '(step(clvl, 3:2, 9:3))d8';
/** Пока стоит пушка. */
const CANNON = 'act:eldritch-cannon';
/** С 15 уровня обе пушки стреляют одним бонусным действием. */
const BOTH = { joins: ['cannon-flamethrower', 'cannon-force-ballista', 'cannon-protector'], joinsAt: 15 };

/** @type {any} */
export const artillerist = {
  id: 'artillerist', n: 'Артиллерист', en: 'Artillerist', book: 'tce', page: 17, cls: ARTIFICER,
  levels: { 3: ['artillerist-tools', 'artillerist-spells', 'eldritch-cannon'], 5: ['arcane-firearm'], 9: ['explosive-cannon'], 15: ['fortified-position'] },
  feats: [
    { id: 'artillerist-tools', n: 'Владение инструментами', en: 'Tool Proficiency', mods: [{ k: 'prof.tool.woodcarvers-tools' }], choose: [otherTool('artillerist-tools-other', 'tool.woodcarvers-tools')], note: 'если уже владеете инструментами резчика по дереву — другой набор инструментов ремесленника на выбор' },
    { id: 'artillerist-spells', n: 'Заклинания артиллериста', en: 'Artillerist Spells', spells: specialistSpells([['shield', 'thunderwave'], ['scorching-ray', 'shatter'], ['fireball', 'wind-wall'], ['ice-storm', 'wall-of-fire'], ['cone-of-cold', 'wall-of-force']]) },
    {
      // Действием с инструментами резчика или кузнеца — магическая пушка Маленькая или Крошечная в 5 футах (КД 18, хиты 5 × уровень изобретателя,
      // иммунитет к яду, психической энергии и состояниям); час или до 0 хитов; раз до продолжительного отдыха или за ячейку 1 круга и выше.
      // Бонусным действием (вы в 60 футах) — выстрел и шаг до 15 футов, если у пушки ноги.
      id: 'eldritch-cannon', n: 'Мистическая пушка', en: 'Eldritch Cannon',
      acts: [
        { id: 'eldritch-cannon', n: 'Создать мистическую пушку', cost: 'action', joins: ['eldritch-cannon'], joinsAt: 15, use: LONG1, payAlt: [{ slot: 1 }], range: 5, eff: { id: 'eldritch-cannon', dur: '1 h' }, summon: { creature: 'eldritch-cannon', turn: 'my-turn', hold: true, max: 'step(clvl, 3:1, 15:2)' }, note: 'вид пушки — огнемёт, силовая баллиста или защитник; КД 18, хиты 5 × уровень изобретателя; одна пушка (с 15 уровня две); убрать — действием; «Починка» лечит ей 2к6' },
        { id: 'cannon-flamethrower', n: 'Пушка: огнемёт', spot: 'window', cost: 'bonus', ...BOTH, if: CANNON, area: { shape: 'cone', size: 15 }, save: { ab: 'dex', half: true }, dmg: [{ d: CANNON_DIE, t: 'fire' }], note: 'конус от пушки; горючие бесхозные предметы загораются; вы в 60 футах от пушки' },
        { id: 'cannon-force-ballista', n: 'Пушка: силовая баллиста', spot: 'window', cost: 'bonus', ...BOTH, if: CANNON, atk: 'ranged-spell', range: 120, tgt: { n: 1 }, dmg: [{ d: CANNON_DIE, t: 'force' }], note: 'дальность — от пушки; попавшее существо отлетает от пушки на 5 футов' },
        { id: 'cannon-protector', n: 'Пушка: защитник', spot: 'window', cost: 'bonus', ...BOTH, if: CANNON, area: { shape: 'emanation', size: 10 }, tgt: { self: true, many: true }, thp: '1d8 + max(1, mod.int)', note: 'пушке и выбранным существам в 10 футах от неё' },
      ],
    },
    {
      // После продолжительного отдыха инструментами резчика — волшебная палочка, посох или жезл становится магическим огнестрелом: фокусировка
      // заклинаний изобретателя; заклинание изобретателя через него — +1к8 к одному броску урона.
      id: 'arcane-firearm', n: 'Мистическое огнестрельное оружие', en: 'Arcane Firearm',
      acts: [{ id: 'arcane-firearm', n: 'Мистическое огнестрельное оружие', cost: 'free', when: 'dmg-roll', if: 'cls:artificer', roll: '1d8', hook: 'add-die', note: 'к одному броску урона заклинания изобретателя, наложенного через огнестрел' }],
      note: 'знаки вырезают после продолжительного отдыха на палочке, посохе или жезле; новые знаки на другой вещи стирают прежние',
    },
    {
      // Урон пушки +1к8. Действием (вы в 60 футах) взорвать пушку: существа в 20 футах — спасбросок Ловкости, 3к8 силовым полем, при успехе половина.
      id: 'explosive-cannon', n: 'Взрывоопасная пушка', en: 'Explosive Cannon', lifts: ['eldritch-cannon'],
      acts: [{ id: 'cannon-detonate', n: 'Взорвать пушку', spot: 'window', cost: 'action', if: CANNON, area: { shape: 'sphere', size: 20 }, save: { ab: 'dex', half: true }, dmg: [{ d: '3d8', t: 'force' }], note: 'пушка уничтожается; вы в 60 футах от неё' }],
    },
    // Вы и союзники в 10 футах от пушки — в укрытии на половину; две пушки сразу (одним действием, не одной ячейкой), обе стреляют одним бонусным действием.
    { id: 'fortified-position', n: 'Укреплённая позиция', en: 'Fortified Position', lifts: ['eldritch-cannon'], note: 'в 10 футах от вашей пушки вы и союзники в укрытии наполовину: включите его в «Общих действиях»; пушек может быть две, создаются одним действием, стреляют одним бонусным действием' },
  ],
};

/** Кости Магического разряда: 2к6, с 15 уровня (Улучшенный защитник) 4к6. */
const JOLT = '(step(clvl, 9:2, 15:4))d6';

/** @type {any} */
export const battleSmith = {
  id: 'battle-smith', n: 'Боевой кузнец', en: 'Battle Smith', book: 'tce', page: 18, cls: ARTIFICER,
  levels: { 3: ['battle-smith-tools', 'battle-ready', 'battle-smith-spells', 'steel-defender'], 5: ['battle-smith-extra-attack'], 9: ['arcane-jolt'], 15: ['improved-defender'] },
  feats: [
    { id: 'battle-smith-tools', n: 'Владение инструментами', en: 'Tool Proficiency', mods: [{ k: 'prof.tool.smiths-tools' }], choose: [otherTool('battle-smith-tools-other', 'tool.smiths-tools')], note: 'если уже владеете инструментами кузнеца — другой набор инструментов ремесленника на выбор' },
    {
      // Воинское оружие; атакуя волшебным оружием — Интеллект вместо Силы или Ловкости к атаке и урону.
      id: 'battle-ready', n: 'Боевая готовность', en: 'Battle Ready',
      mods: [{ k: 'prof.weapon.martial' }, { k: 'weapon.ab', v: 'mod.int', if: 'magic' }, { k: 'weapon.ab.ranged', v: 'mod.int', if: 'magic' }],
    },
    { id: 'battle-smith-spells', n: 'Заклинания боевого кузнеца', en: 'Battle Smith Spells', spells: specialistSpells([['heroism', 'shield'], ['branding-smite', 'warding-bond'], ['aura-of-vitality', 'conjure-barrage'], ['aura-of-purity', 'fire-shield'], ['banishing-smite', 'mass-cure-wounds']]) },
    {
      // Стальной защитник (существо с вашим бонусом мастерства): ходит сразу после вас, без приказа только Уклонение; приказ — бонусным действием.
      // Умер в пределах часа — действием с инструментами кузнеца в 5 футах и за ячейку 1 круга и выше оживить через минуту с полными хитами.
      // После продолжительного отдыха с инструментами кузнеца можно создать нового (прежний гибнет).
      id: 'steel-defender', n: 'Стальной защитник', en: 'Steel Defender',
      acts: [
        { id: 'steel-defender', n: 'Создать стального защитника', cost: 'free', when: 'rest-long', summon: { creature: 'steel-defender', order: 'bonus' }, note: 'нужны инструменты кузнеца; прежний защитник гибнет; ходит сразу после вас, без приказа только Уклоняется' },
        { id: 'steel-defender-command', n: 'Приказ защитнику', cost: 'bonus', if: 'sum:steel-defender', note: 'защитник делает действие из своего блока или другое; без приказа — Уклонение (если вы недееспособны — любое)' },
        { id: 'steel-defender-revive', n: 'Оживить защитника', cost: 'action', pay: [{ slot: 1 }], range: 5, revive: 'steel-defender', eff: { dur: '1 min' }, note: 'умер не больше часа назад; нужны инструменты кузнеца; оживает через минуту с полными хитами' },
      ],
      note: '«Починка» лечит защитнику 2к6 хитов; защитник гибнет, если вы умерли',
    },
    { id: 'battle-smith-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }] },
    {
      // Попали волшебным оружием или попал защитник — 2к6 силовым полем цели или 2к6 лечения существу в 30 футах от цели.
      // Интеллект раз (не меньше 1) до продолжительного отдыха, не чаще раза в ход.
      id: 'arcane-jolt', n: 'Магическая встряска', en: 'Arcane Jolt',
      res: [{ id: 'arcane-jolt', n: 'Магическая встряска', max: INT1, on: 'long' }],
      acts: [
        { id: 'arcane-jolt-harm', n: 'Магическая встряска: урон', cost: 'free', when: 'my-hit', if: 'magic', turnOnce: 'arcane-jolt', pay: [{ res: 'arcane-jolt' }], dmg: [{ d: JOLT, t: 'force' }], note: 'попадание волшебным оружием или атакой стального защитника; не чаще раза в ход' },
        { id: 'arcane-jolt-heal', n: 'Магическая встряска: лечение', cost: 'free', when: 'my-hit', if: 'magic', turnOnce: 'arcane-jolt', pay: [{ res: 'arcane-jolt' }], range: 30, tgt: { n: 1, self: true }, heal: JOLT, note: 'существо или предмет в 30 футах от цели; попадание волшебным оружием или защитником; не чаще раза в ход' },
      ],
    },
    // Встряска — 4к6 (уже в формуле); защитник +2 к КД; его «Отражение атаки» наносит атакующему 1к4 + Интеллект силовым полем.
    {
      id: 'improved-defender', n: 'Улучшенный защитник', en: 'Improved Defender', lifts: ['arcane-jolt', 'steel-defender'],
      acts: [{ id: 'improved-defender-deflect', n: 'Отражение атаки: ответный урон', cost: 'free', when: 'ally-attacked', if: 'sum:steel-defender', dmg: [{ d: '1d4 + mod.int', t: 'force' }], note: 'защитник сделал «Отражение атаки»: атакующий получает урон силовым полем' }],
      note: 'стальной защитник +2 к КД; его «Отражение атаки» наносит атакующему 1к4 + ваш Интеллект силовым полем; 4к6 Магической встряски уже посчитаны',
    },
  ],
};

/** Все специализации по порядку книги. @type {any[]} */
export const artificerSpecialists = [alchemist, armorer, artillerist, battleSmith];
