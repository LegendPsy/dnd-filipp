// Специализации изобретателя, «Котёл Таши» 2014 (стр. 14–19): Алхимик, Бронник, Артиллерист, Боевой кузнец.
// Алхимик, Артиллерист и Боевой кузнец впервые вышли в «Эберроне: Восстание после Последней войны»; берём правленую версию «Котла Таши».
// Внесено заново из правил (этап F, тред «Сделать класс изобретателя»). Сверка: английский оригинал (зеркало 5etools, class-artificer.json).
// Русские названия сверены со страницами dnd.su.

import { ARTIFICER, specialistSpells } from './parts.js';

/** Интеллект, не меньше 1 (Реставрирующие реагенты, Магическая встряска). */
const INT1 = 'max(1, mod.int)';
/** Раз до продолжительного отдыха. */
const LONG1 = { n: 1, on: 'long' };

/** Таблица «Экспериментальный эликсир» (к6): что получает выпивший. */
const ELIXIR_ROWS = [
  { lo: 1, hi: 1, id: 'elixir-healing', n: 'Лечение', cost: 'auto', heal: '2d4 + mod.int', note: 'выпивший восстанавливает 2к4 + Интеллект изобретателя хитов' },
  { lo: 2, hi: 2, id: 'elixir-swiftness', n: 'Быстрота', cost: 'auto', eff: { id: 'elixir-swiftness', dur: '1 h', mods: [{ k: 'speed.walk.add', v: 10 }] }, note: 'скорость ходьбы выпившего +10 футов на час' },
  { lo: 3, hi: 3, id: 'elixir-resilience', n: 'Стойкость', cost: 'auto', eff: { id: 'elixir-resilience', dur: '10 min', mods: [{ k: 'ac', v: 1 }] }, note: '+1 к КД на 10 минут' },
  { lo: 4, hi: 4, id: 'elixir-boldness', n: 'Смелость', cost: 'auto', eff: { id: 'elixir-boldness', dur: '1 min', mods: [{ k: 'atk.all', v: '1d4' }, { k: 'save.all', v: '1d4' }] }, note: 'минуту +1к4 ко всем броскам атаки и спасброскам' },
  { lo: 5, hi: 5, id: 'elixir-flight', n: 'Полёт', cost: 'auto', eff: { id: 'elixir-flight', dur: '10 min', mods: [{ k: 'speed.fly', v: 10 }] }, note: 'скорость полёта 10 футов на 10 минут' },
  { lo: 6, hi: 6, id: 'elixir-transformation', n: 'Превращение', cost: 'auto', note: 'тело меняется, как от «Смены обличья» (выбирает выпивший), на 10 минут' },
];

/** @type {any} */
export const alchemist = {
  id: 'alchemist', n: 'Алхимик', en: 'Alchemist', book: 'tce', page: 14, cls: ARTIFICER,
  levels: { 3: ['alchemist-tools', 'alchemist-spells', 'experimental-elixir'], 5: ['alchemical-savant'], 9: ['restorative-reagents'], 15: ['chemical-mastery'] },
  feats: [
    { id: 'alchemist-tools', n: 'Владение инструментами', en: 'Tool Proficiency', mods: [{ k: 'prof.tool.alchemists-supplies' }], note: 'если уже владеете инструментами алхимика — другой набор инструментов ремесленника на выбор' },
    { id: 'alchemist-spells', n: 'Заклинания алхимика', en: 'Alchemist Spells', spells: specialistSpells([['healing-word', 'ray-of-sickness'], ['flaming-sphere', 'melfs-acid-arrow'], ['gaseous-form', 'mass-healing-word'], ['blight', 'death-ward'], ['cloudkill', 'raise-dead']]) },
    {
      // После продолжительного отдыха эликсир в пустой фляге (нужны инструменты алхимика при себе): к6 по таблице; с 6 уровня два, с 15 — три,
      // каждый бросается отдельно. Ещё — действием за ячейку 1 круга и выше, тогда эффект выбираете. Держится, пока не выпит или до конца следующего продолжительного отдыха.
      id: 'experimental-elixir', n: 'Экспериментальный эликсир', en: 'Experimental Elixir',
      table: { id: 'experimental-elixir', n: 'Экспериментальный эликсир', die: 6, rows: ELIXIR_ROWS },
      acts: [
        { id: 'experimental-elixir', n: 'Экспериментальный эликсир', cost: 'free', when: 'rest-long', roll: '1d6', note: 'эликсиров после отдыха: 1, с 6 уровня 2, с 15 уровня 3 — каждый бросается отдельно; нужна пустая фляга' },
        { id: 'experimental-elixir-slot', n: 'Эликсир за ячейку', cost: 'action', pay: [{ slot: 1 }], note: 'эффект выбираете по таблице; нужна пустая фляга' },
      ],
      note: 'выпить или влить недееспособному — действием; эликсир держится до конца вашего следующего продолжительного отдыха',
    },
    {
      // Заклинание через инструменты алхимика: + Интеллект (не меньше 1) к одному броску лечения или урона кислотой, огнём, некротической энергией или ядом.
      id: 'alchemical-savant', n: 'Учёный алхимик', en: 'Alchemical Savant',
      mods: [
        { k: 'heal.spell', v: INT1, if: 'item:alchemist', once: 'cast' },
        { k: 'dmg.spell', v: INT1, if: 'item:alchemist & type:acid|fire|necro|poi', once: 'cast' },
      ],
      note: 'только к одному броску заклинания: лечению или урону',
    },
    {
      // Выпивший ваш эликсир получает 2к6 + Интеллект (не меньше 1) временных хитов. «Малое восстановление» без ячейки и подготовки,
      // через инструменты алхимика, Интеллект раз (не меньше 1) до продолжительного отдыха.
      id: 'restorative-reagents', n: 'Восстанавливающие реагенты', en: 'Restorative Reagents',
      spells: [{ id: 'lesser-restoration', how: 'innate', cls: ARTIFICER, use: { n: INT1, on: 'long' } }],
      acts: [{ id: 'restorative-reagents', n: 'Восстанавливающие реагенты', cost: 'free', tgt: { n: 1, self: true }, thp: '2d6 + mod.int', note: 'выпивший ваш эликсир получает временные хиты (не меньше 1)' }],
      note: '«Малое восстановление» этим умением — только через инструменты алхимика',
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

/** Модель магического доспеха. */
const GUARDIAN = 'mode:armor-model=guardian';
const INFILTRATOR = 'mode:armor-model=infiltrator';

/** @type {any} */
export const armorer = {
  id: 'armorer', n: 'Бронник', en: 'Armorer', book: 'tce', page: 15, cls: ARTIFICER,
  levels: { 3: ['armorer-tools', 'armorer-spells', 'arcane-armor', 'armor-model'], 5: ['armorer-extra-attack'], 9: ['armor-modifications'], 15: ['perfected-armor'] },
  feats: [
    { id: 'armorer-tools', n: 'Владение инструментами', en: 'Tools of the Trade', mods: [{ k: 'prof.armor.heavy' }, { k: 'prof.tool.smiths-tools' }], note: 'если уже владеете инструментами кузнеца — другой набор инструментов ремесленника на выбор' },
    { id: 'armorer-spells', n: 'Заклинания бронника', en: 'Armorer Spells', spells: specialistSpells([['magic-missile', 'thunderwave'], ['mirror-image', 'shatter'], ['hypnotic-pattern', 'lightning-bolt'], ['fire-shield', 'greater-invisibility'], ['passwall', 'wall-of-force']]) },
    {
      // Действием с инструментами кузнеца в руке надетый доспех становится магическим: без требования Силы, фокусировка заклинаний изобретателя,
      // не снять против воли, закрывает всё тело (шлем — бонусным действием), заменяет конечности; снять или надеть — действием.
      id: 'arcane-armor', n: 'Мистический доспех', en: 'Arcane Armor',
      acts: [{ id: 'arcane-armor', n: 'Мистический доспех', cost: 'action', range: 'self', eff: { id: 'arcane-armor', dur: 'disp' }, note: 'нужны инструменты кузнеца в руке; доспех остаётся магическим, пока не наденете другой или не умрёте' }],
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
      ],
      acts: [
        // Страж: рукавицы — простое рукопашное оружие (рука пуста), 1к8 звуком; попавший до начала вашего хода с помехой атакует не вас
        { id: 'thunder-gauntlets', n: 'Громовые перчатки', cost: 'action', if: GUARDIAN, atk: 'melee-weapon', reach: 5, hit: 'pb + mod.int', dmg: [{ d: '1d8 + mod.int', t: 'snd' }], note: 'рука ничего не держит; попавший до начала вашего следующего хода атакует с помехой всех, кроме вас; можно и как атака действия Атака' },
        // Страж: бонусным действием временные хиты = уровень изобретателя (заменяют прежние); бонус мастерства раз до продолжительного отдыха
        { id: 'defensive-field', n: 'Защитное поле', cost: 'bonus', if: GUARDIAN, pay: [{ res: 'defensive-field' }], tgt: { self: 'only' }, thp: 'clvl', note: 'пропадают, если снимете доспех' },
        // Лазутчик: узел молний — простое дальнобойное оружие 90/300, 1к6 электричеством; раз в свой ход по попавшему ещё 1к6
        { id: 'lightning-launcher', n: 'Метатель молний', cost: 'action', if: INFILTRATOR, atk: 'ranged-weapon', range: 90, hit: 'pb + mod.int', dmg: [{ d: '1d6 + mod.int', t: 'elec' }], note: 'дальность 90/300; можно и как атака действия Атака' },
        { id: 'lightning-launcher-extra', n: 'Метатель молний: ещё разряд', cost: 'free', when: 'my-hit', if: `${INFILTRATOR} & turn:own & with:lightning-launcher`, turnOnce: 'lightning-launcher-extra', dmg: [{ d: '1d6', t: 'elec' }], note: 'раз в свой ход, когда попали молниемётом' },
      ],
      note: 'модель меняют после короткого или продолжительного отдыха, с инструментами кузнеца в руке; всё — пока на вас магический доспех',
    },
    { id: 'armorer-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }] },
    {
      // Доспех — четыре вещи для вливаний: нагрудник, сапоги, шлем, оружие модели. Вещей с вливанием на 2 больше, но лишние — только части доспеха.
      id: 'armor-modifications', n: 'Модификации доспеха', en: 'Armor Modifications',
      mods: [{ k: 'x.armor_infusions', v: 2 }],
      note: 'две лишние вещи с вливанием — только части магического доспеха; вливания переходят при смене модели',
    },
    {
      // Страж: существо до Огромного в 30 футах заканчивает ход — реакцией спасбросок Силы, провал — притянуть до 25 футов; оказалось в 5 футах —
      // рукопашная атака оружием той же реакцией; бонус мастерства раз до продолжительного отдыха.
      // Лазутчик: получивший урон молниемёта светится до начала вашего хода: тусклый свет 5 футов, помеха на атаки по вам, следующая атака по нему с преимуществом
      // и при попадании ещё 1к6 электричеством.
      id: 'perfected-armor', n: 'Идеальная броня', en: 'Perfected Armor',
      acts: [
        { id: 'perfected-guardian-pull', n: 'Притяжение стража', cost: 'reaction', when: 'end-turn-near', if: GUARDIAN, use: { n: 'pb', on: 'long' }, range: 30, tgt: { n: 1 }, save: { ab: 'str' }, grant: { n: 1, only: 'melee-weapon' }, note: 'существо Огромное и меньше; провал — притянуть до 25 футов; оказалось в 5 футах — рукопашная атака оружием этой же реакцией' },
        { id: 'perfected-infiltrator-glimmer', n: 'Мерцание лазутчика', cost: 'free', when: 'my-hit', if: INFILTRATOR, dmg: [{ d: '1d6', t: 'elec' }], note: 'получивший урон молниемёта до начала вашего хода светится: помеха на атаки по вам, следующая атака по нему с преимуществом, при попадании ею ещё 1к6 электричеством' },
      ],
    },
  ],
};

/** Урон пушки: 2к8, с 9 уровня (Взрывоопасная пушка) 3к8. */
const CANNON_DIE = '(step(clvl, 3:2, 9:3))d8';
/** Пока стоит пушка. */
const CANNON = 'act:eldritch-cannon';

/** @type {any} */
export const artillerist = {
  id: 'artillerist', n: 'Артиллерист', en: 'Artillerist', book: 'tce', page: 17, cls: ARTIFICER,
  levels: { 3: ['artillerist-tools', 'artillerist-spells', 'eldritch-cannon'], 5: ['arcane-firearm'], 9: ['explosive-cannon'], 15: ['fortified-position'] },
  feats: [
    { id: 'artillerist-tools', n: 'Владение инструментами', en: 'Tool Proficiency', mods: [{ k: 'prof.tool.woodcarvers-tools' }], note: 'если уже владеете инструментами резчика по дереву — другой набор инструментов ремесленника на выбор' },
    { id: 'artillerist-spells', n: 'Заклинания артиллериста', en: 'Artillerist Spells', spells: specialistSpells([['shield', 'thunderwave'], ['scorching-ray', 'shatter'], ['fireball', 'wind-wall'], ['ice-storm', 'wall-of-fire'], ['cone-of-cold', 'wall-of-force']]) },
    {
      // Действием с инструментами резчика или кузнеца — магическая пушка Маленькая или Крошечная в 5 футах (КД 18, хиты 5 × уровень изобретателя,
      // иммунитет к яду, психической энергии и состояниям); час или до 0 хитов; раз до продолжительного отдыха или за ячейку 1 круга и выше.
      // Бонусным действием (вы в 60 футах) — выстрел и шаг до 15 футов, если у пушки ноги.
      id: 'eldritch-cannon', n: 'Мистическая пушка', en: 'Eldritch Cannon',
      acts: [
        { id: 'eldritch-cannon', n: 'Создать мистическую пушку', cost: 'action', use: LONG1, payAlt: [{ slot: 1 }], range: 5, eff: { id: 'eldritch-cannon', dur: '1 h' }, summon: { creature: 'eldritch-cannon', turn: 'my-turn' }, note: 'вид пушки — огнемёт, силовая баллиста или защитник; КД 18, хиты 5 × уровень изобретателя; одна пушка (с 15 уровня две); убрать — действием; «Починка» лечит ей 2к6' },
        { id: 'cannon-flamethrower', n: 'Пушка: огнемёт', cost: 'bonus', if: CANNON, area: { shape: 'cone', size: 15 }, save: { ab: 'dex', half: true }, dmg: [{ d: CANNON_DIE, t: 'fire' }], note: 'конус от пушки; горючие бесхозные предметы загораются; вы в 60 футах от пушки' },
        { id: 'cannon-force-ballista', n: 'Пушка: силовая баллиста', cost: 'bonus', if: CANNON, atk: 'ranged-spell', range: 120, tgt: { n: 1 }, dmg: [{ d: CANNON_DIE, t: 'force' }], note: 'дальность — от пушки; попавшее существо отлетает от пушки на 5 футов' },
        { id: 'cannon-protector', n: 'Пушка: защитник', cost: 'bonus', if: CANNON, area: { shape: 'emanation', size: 10 }, thp: '1d8 + max(1, mod.int)', note: 'пушке и выбранным существам в 10 футах от неё' },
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
      id: 'explosive-cannon', n: 'Взрывоопасная пушка', en: 'Explosive Cannon',
      acts: [{ id: 'cannon-detonate', n: 'Взорвать пушку', cost: 'action', if: CANNON, area: { shape: 'sphere', size: 20 }, save: { ab: 'dex', half: true }, dmg: [{ d: '3d8', t: 'force' }], note: 'пушка уничтожается; вы в 60 футах от неё' }],
    },
    // Вы и союзники в 10 футах от пушки — в укрытии на половину; две пушки сразу (одним действием, не одной ячейкой), обе стреляют одним бонусным действием.
    { id: 'fortified-position', n: 'Укреплённая позиция', en: 'Fortified Position', note: 'в 10 футах от вашей пушки вы и союзники в укрытии на половину (+2 к КД и спасброскам Ловкости); пушек может быть две, создаются одним действием, стреляют одним бонусным действием' },
  ],
};

/** Кости Магического разряда: 2к6, с 15 уровня (Улучшенный защитник) 4к6. */
const JOLT = '(step(clvl, 9:2, 15:4))d6';

/** @type {any} */
export const battleSmith = {
  id: 'battle-smith', n: 'Боевой кузнец', en: 'Battle Smith', book: 'tce', page: 18, cls: ARTIFICER,
  levels: { 3: ['battle-smith-tools', 'battle-ready', 'battle-smith-spells', 'steel-defender'], 5: ['battle-smith-extra-attack'], 9: ['arcane-jolt'], 15: ['improved-defender'] },
  feats: [
    { id: 'battle-smith-tools', n: 'Владение инструментами', en: 'Tool Proficiency', mods: [{ k: 'prof.tool.smiths-tools' }], note: 'если уже владеете инструментами кузнеца — другой набор инструментов ремесленника на выбор' },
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
        { id: 'steel-defender-command', n: 'Приказ защитнику', cost: 'bonus', note: 'защитник делает действие из своего блока или другое; без приказа — Уклонение (если вы недееспособны — любое)' },
        { id: 'steel-defender-revive', n: 'Оживить защитника', cost: 'action', pay: [{ slot: 1 }], range: 5, note: 'умер не больше часа назад; нужны инструменты кузнеца; оживает через минуту с полными хитами' },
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
        { id: 'arcane-jolt-harm', n: 'Разряд: урон', cost: 'free', when: 'my-hit', if: 'magic', turnOnce: 'arcane-jolt', pay: [{ res: 'arcane-jolt' }], dmg: [{ d: JOLT, t: 'force' }], note: 'попадание волшебным оружием или атакой стального защитника; не чаще раза в ход' },
        { id: 'arcane-jolt-heal', n: 'Разряд: лечение', cost: 'free', when: 'my-hit', if: 'magic', turnOnce: 'arcane-jolt', pay: [{ res: 'arcane-jolt' }], range: 30, tgt: { n: 1, self: true }, heal: JOLT, note: 'существо или предмет в 30 футах от цели; попадание волшебным оружием или защитником; не чаще раза в ход' },
      ],
    },
    // Разряд — 4к6 (уже в формуле); защитник +2 к КД; его «Отражение атаки» наносит атакующему 1к4 + Интеллект силовым полем.
    { id: 'improved-defender', n: 'Улучшенный защитник', en: 'Improved Defender', note: 'стальной защитник +2 к КД; его «Отражение атаки» наносит атакующему 1к4 + ваш Интеллект силовым полем; разряд 4к6 уже посчитан' },
  ],
};

/** Все специализации по порядку книги. @type {any[]} */
export const artificerSpecialists = [alchemist, armorer, artillerist, battleSmith];
