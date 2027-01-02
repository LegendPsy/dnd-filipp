// Покровители колдуна из других книг редакции 2014: Бессмертный (SCAG), Небожитель и Ведьмовской клинок (XGE),
// Глубинный и Гений (TCE), Нежить (VRGR). Внесено заново из правил (этап F, тред «Сделать класс колдуна»).
// Сверка: английский оригинал (зеркало 5etools, class-warlock.json). Русские названия — по памяти dnd.su, ждут сверки.
// Призыв существ (Проклятый призрак) — заметкой: призрака среди существ приложения пока нет.

import { WARLOCK, expandedList } from './parts.js';

/** Раз до короткого или продолжительного отдыха. */
const SHORT = { n: 1, on: 'short' };
/** Раз до продолжительного отдыха. */
const LONG = { n: 1, on: 'long' };
/** Столько раз, каков бонус мастерства, до продолжительного отдыха. */
const PB_LONG = { n: 'pb', on: 'long' };
/** Возвращается через 1к4 продолжительных отдыха: кость бросает само применение. */
const D4_RESTS = { n: 1, on: 'long', rests: '1d4' };
/** Чем бьёт выбранное оружие (Воин проклятий). */
const CHA = ['weapon.ab', 'weapon.ab.ranged'];
/** Только на себя. */
const SELF = { self: 'only' };

/** @type {any} */
export const undying = {
  id: 'undying', n: 'Бессмертный', en: 'The Undying', book: 'scag', page: 139, cls: WARLOCK,
  levels: { 1: ['undying-spells', 'among-the-dead'], 6: ['defy-death'], 10: ['undying-nature'], 14: ['indestructible-life'] },
  feats: [
    { id: 'undying-spells', n: 'Расширенный список заклинаний', en: 'Expanded Spell List', spells: expandedList([['false-life', 'ray-of-sickness'], ['blindness-deafness', 'silence'], ['feign-death', 'speak-with-dead'], ['aura-of-life', 'death-ward'], ['contagion', 'legend-lore']]) },
    {
      // Уход за умирающим — заговор колдуна (не в счёт); преимущество на спасброски от болезней; нежить, нацелившая на вас атаку
      // или вредное заклинание, — спасбросок Мудрости, провал: выбирает другую цель
      id: 'among-the-dead', n: 'Среди мёртвых', en: 'Among the Dead',
      spells: [{ id: 'spare-the-dying', how: 'known', cls: WARLOCK }],
      mods: [{ k: 'adv.save', if: 'vs:disease' }],
      acts: [{ id: 'among-the-dead', n: 'Среди мёртвых', cost: 'free', when: 'attacked', save: { ab: 'wis' }, sameFoe: 'save', note: 'только нежить, нацелившая атаку или вредное заклинание на вас одного: провал — выбирает другую цель или теряет атаку; успех или ваша атака по ней — сутки на неё не действует' }],
      note: 'нежить, нацелившая на вас атаку или вредное заклинание (не по площади), делает спасбросок Мудрости против вашей Сл: провал — другая цель или ничего; успех или ваша атака по ней — на сутки к этому невосприимчива',
    },
    {
      // преуспели в спасброске от смерти или стабилизировали существо Уходом за умирающим — 1к8 + Телосложение хитов (не меньше 1)
      id: 'defy-death', n: 'Вызов смерти', en: 'Defy Death',
      acts: [
        { id: 'defy-death', n: 'Вызов смерти', cost: 'free', when: 'zero', use: LONG, tgt: SELF, heal: '1d8 + mod.con', healMin: 1, note: 'после успешного спасброска от смерти' },
        { id: 'defy-death-spare', n: 'Вызов смерти: спасли другого', cost: 'free', when: 'cast', if: 'spell:spare-the-dying', pay: [{ res: 'defy-death' }], tgt: SELF, heal: '1d8 + mod.con', healMin: 1, note: 'стабилизировали существо «Уходом за умирающим»' },
      ],
    },
    {
      // Не нужны еда, вода, сон и дыхание; старение вдесятеро медленнее, магически не состарить. Защиты от магического сна в книге нет.
      id: 'undying-nature', n: 'Бессмертная природа', en: 'Undying Nature',
      note: 'задерживаете дыхание сколько угодно; не нужны еда, вода и сон (отдых нужен); за 10 лет стареете на год, магически вас не состарить',
    },
    {
      // бонусным действием 1к8 + уровень колдуна хитов; приложенная отрубленная часть тела прирастает
      id: 'indestructible-life', n: 'Неразрушимая жизнь', en: 'Indestructible Life',
      acts: [{ id: 'indestructible-life', n: 'Неразрушимая жизнь', cost: 'bonus', use: SHORT, tgt: SELF, heal: '1d8 + clvl', note: 'приложенная на место отрубленная часть тела прирастает' }],
    },
  ],
};

/** @type {any} */
export const celestial = {
  id: 'celestial', n: 'Небожитель', en: 'The Celestial', book: 'xge', page: 54, cls: WARLOCK,
  levels: { 1: ['celestial-spells', 'celestial-cantrips', 'healing-light'], 6: ['radiant-soul'], 10: ['celestial-resilience'], 14: ['searing-vengeance'] },
  feats: [
    { id: 'celestial-spells', n: 'Расширенный список заклинаний', en: 'Expanded Spell List', spells: expandedList([['cure-wounds', 'guiding-bolt'], ['flaming-sphere', 'lesser-restoration'], ['daylight', 'revivify'], ['guardian-of-faith', 'wall-of-fire'], ['flame-strike', 'greater-restoration']]) },
    // Священное пламя и Свет — заговоры колдуна, не в счёт известных
    { id: 'celestial-cantrips', n: 'Дополнительные заговоры', en: 'Bonus Cantrips', spells: [{ id: 'sacred-flame', how: 'known', cls: WARLOCK }, { id: 'light', how: 'known', cls: WARLOCK }] },
    {
      // запас к6: 1 + уровень колдуна; бонусным действием лечит видимое существо в 60 футах, за раз не больше модификатора Харизмы костей (не меньше одной)
      id: 'healing-light', n: 'Исцеляющий свет', en: 'Healing Light',
      res: [{ id: 'healing-light', n: 'Кости исцеляющего света', max: '1 + clvl', on: 'long' }],
      acts: [{ id: 'healing-light', n: 'Исцеляющий свет', cost: 'bonus', range: 60, tgt: { n: 1, self: true }, pay: [{ res: 'healing-light', n: 'n', max: 'max(1, mod.cha)' }], heal: '(n)d6' }],
    },
    {
      // сопротивление излучению; к одному броску урона излучением или огнём своего заклинания по одной цели — модификатор Харизмы
      id: 'radiant-soul', n: 'Сияющая душа', en: 'Radiant Soul',
      mods: [{ k: 'res.rad' }, { k: 'dmg.spell', v: 'mod.cha', if: 'type:rad|fire', once: 'cast' }],
    },
    {
      // после короткого или продолжительного отдыха: себе временные хиты уровень колдуна + Харизма; до пяти видимых — половина уровня + Харизма
      id: 'celestial-resilience', n: 'Небесная стойкость', en: 'Celestial Resilience',
      acts: [{ id: 'celestial-resilience', n: 'Небесная стойкость', cost: 'free', when: ['rest-short', 'rest-long'], auto: true, tgt: SELF, thp: 'clvl + mod.cha', note: 'ещё до пяти видимых существ получают по половине уровня колдуна (вниз) + модификатор Харизмы временных хитов' }],
    },
    {
      // вместо спасброска от смерти в начале хода: половина максимума хитов, можно встать; существа на выбор в 30 футах — 2к8 + Харизма излучением и ослеплены до конца хода
      id: 'searing-vengeance', n: 'Палящее возмездие', en: 'Searing Vengeance',
      acts: [{ id: 'searing-vengeance', n: 'Палящее возмездие', cost: 'free', when: 'zero', use: LONG, tgt: SELF, heal: 'hp.max / 2', cure: ['prone'], dmg: [{ d: '2d8 + mod.cha', t: 'rad' }], note: 'в начале хода вместо спасброска от смерти; урон и ослепление до конца хода — существам на ваш выбор в 30 футах' }],
    },
  ],
};

/** @type {any} */
export const hexblade = {
  id: 'hexblade', n: 'Ведьмовской клинок', en: 'The Hexblade', book: 'xge', page: 55, cls: WARLOCK,
  levels: { 1: ['hexblade-spells', 'hexblades-curse', 'hex-warrior'], 6: ['accursed-specter'], 10: ['armor-of-hexes'], 14: ['master-of-hexes'] },
  feats: [
    { id: 'hexblade-spells', n: 'Расширенный список заклинаний', en: 'Expanded Spell List', spells: expandedList([['shield', 'wrathful-smite'], ['blur', 'branding-smite'], ['blink', 'elemental-weapon'], ['phantasmal-killer', 'staggering-smite'], ['banishing-smite', 'cone-of-cold']]) },
    {
      // бонусным действием проклясть видимое существо в 30 футах на минуту: +бонус мастерства к урону по нему, критическое на 19–20;
      // проклятый умер — вы восстанавливаете уровень колдуна + Харизма хитов (не меньше 1)
      id: 'hexblades-curse', n: 'Проклятие Ведьмовского клинка', en: "Hexblade's Curse",
      acts: [
        {
          id: 'hexblades-curse', n: 'Проклятие Ведьмовского клинка', cost: 'bonus', use: SHORT, range: 30, tgt: { n: 1 },
          eff: { id: 'hexblades-curse', dur: '1 min', end: 'incapacitated', foe: { move: 'free', at: 14 }, mods: [{ k: 'dmg.all', v: 'pb', if: 'foe:hexblades-curse' }, { k: 'crit.range', v: 19, if: 'foe:hexblades-curse' }] },
          note: 'кончается раньше, если цель или вы умерли или вы недееспособны',
        },
        { id: 'hexblades-curse-kill', n: 'Проклятый умер', cost: 'free', when: 'kill', if: 'act:hexblades-curse & foe:hexblades-curse', tgt: SELF, heal: 'max(1, clvl + mod.cha)', ends: 'hexblades-curse' },
      ],
    },
    {
      // средние доспехи, щиты, воинское оружие; после продолжительного отдыха — одно оружие без «двуручного»: атака и урон им от Харизмы
      id: 'hex-warrior', n: 'Воин проклятий', en: 'Hex Warrior',
      mods: [{ k: 'prof.armor.medium' }, { k: 'prof.armor.shield' }, { k: 'prof.weapon.martial' }, ...CHA.flatMap((k) => [{ k, v: 'mod.cha', if: '!weapon:two-handed & !act:hex-warrior' }, { k, v: 'mod.cha', if: 'weapon:two-handed & own:pact-of-the-blade & !act:hex-warrior' }, { k, v: 'mod.cha', if: 'act:hex-warrior & item:pact & own:pact-of-the-blade' }])],
      acts: [{ id: 'hex-warrior', n: 'Оружие проклятий', cost: 'free', when: 'rest-long', range: 'touch', eff: { dur: 'special', end: 'rest-long', weapon: { not: 'two-handed' }, mods: CHA.map((k) => ({ k, v: 'mod.cha' })) }, note: 'после продолжительного отдыха: атака и урон этим оружием от Харизмы до конца следующего продолжительного отдыха; пока не выбрали, Харизма у любого одноручного' }],
      note: 'Харизма к атаке и урону — только выбранным после продолжительного отдыха оружием без свойства «двуручное» (с Договором клинка — любым оружием договора)',
    },
    {
      // убили гуманоида — его дух встаёт призраком с временными хитами в половину уровня колдуна; своя инициатива, +Харизма к атакам; до конца следующего продолжительного отдыха
      id: 'accursed-specter', n: 'Проклятый призрак', en: 'Accursed Specter',
      acts: [{ id: 'accursed-specter', n: 'Проклятый призрак', cost: 'free', when: 'kill', use: LONG, tags: ['summon'],
        summon: { creature: 'specter', thp: 'floor(lvl.warlock / 2)', hitAdd: 'max(0, mod.cha)', turn: 'own-init' }, eff: { id: 'accursed-specter', dur: 'disp', end: 'rest-long-end' },
        note: 'дух убитого вами гуманоида встаёт призраком: временные хиты — половина уровня колдуна, к атакам модификатор Харизмы (не меньше +0); своя инициатива, слушается ваших слов; уходит в конце вашего следующего продолжительного отдыха' }],
    },
    {
      // проклятая цель попала по вам — реакцией к6: на 4+ промах
      id: 'armor-of-hexes', n: 'Доспех проклятий', en: 'Armor of Hexes',
      acts: [{ id: 'armor-of-hexes', n: 'Доспех проклятий', cost: 'reaction', when: 'hit', if: 'act:hexblades-curse & foe:hexblades-curse', roll: '1d6', note: 'атака проклятой вами цели: на 4 и больше она промахивается, что бы ни выпало' }],
    },
    {
      id: 'master-of-hexes', n: 'Мастер проклятий', en: 'Master of Hexes', lifts: ['hexblades-curse'],
      note: 'проклятая цель умерла — можно перенести проклятие на другое видимое существо в 30 футах (если не недееспособны); хиты за смерть прежней тогда не восстанавливаются',
    },
  ],
};

/** @type {any} */
export const fathomless = {
  id: 'fathomless', n: 'Глубинный', en: 'The Fathomless', book: 'tce', page: 73, cls: WARLOCK,
  levels: { 1: ['fathomless-spells', 'tentacle-of-the-deeps', 'gift-of-the-sea'], 6: ['oceanic-soul', 'guardian-coil'], 10: ['grasping-tentacles'], 14: ['fathomless-plunge'] },
  feats: [
    { id: 'fathomless-spells', n: 'Расширенный список заклинаний', en: 'Expanded Spell List', spells: expandedList([['create-or-destroy-water', 'thunderwave'], ['gust-of-wind', 'silence'], ['lightning-bolt', 'sleet-storm'], ['control-water', 'summon-elemental'], ['bigbys-hand', 'cone-of-cold']]), note: 'Призыв духа стихии — только водный; Могучая рука выглядит щупальцем' },
    {
      // бонусным действием щупальце 10 футов в видимой точке в 60 футах на минуту; рукопашная атака заклинанием по существу в 10 футах от него:
      // 1к8 холодом (с 10 уровня 2к8) и скорость −10 футов до начала вашего хода; бонусным действием сдвинуть на 30 футов и снова атаковать
      id: 'tentacle-of-the-deeps', n: 'Щупальце глубин', en: 'Tentacle of the Deeps',
      acts: [
        { id: 'tentacle-of-the-deeps', n: 'Щупальце глубин', cost: 'bonus', use: PB_LONG, range: 60, reach: 10, atk: 'melee-spell', dmg: [{ d: '(step(clvl, 1:1, 10:2))d8', t: 'cold' }], eff: { id: 'tentacle-of-the-deeps', dur: '1 min' }, note: 'атака по существу в 10 футах от щупальца; попадание — скорость цели −10 футов до начала вашего хода' },
        { id: 'tentacle-strike', n: 'Щупальце: сдвинуть и ударить', cost: 'bonus', if: 'act:tentacle-of-the-deeps', reach: 10, atk: 'melee-spell', dmg: [{ d: '(step(clvl, 1:1, 10:2))d8', t: 'cold' }], note: 'сдвинуть щупальце до 30 футов и атаковать снова' },
      ],
    },
    { id: 'gift-of-the-sea', n: 'Дар моря', en: 'Gift of the Sea', mods: [{ k: 'speed.swim', v: 40 }, { k: 'breathe.water' }] },
    {
      id: 'oceanic-soul', n: 'Океаническая душа', en: 'Oceanic Soul', mods: [{ k: 'res.cold' }],
      note: 'полностью под водой вы понимаете речь полностью погружённых существ, а они — вашу',
    },
    {
      // реакцией: вы или видимое существо в 10 футах от щупальца получает урон — уменьшить его на 1к8 (с 10 уровня 2к8)
      id: 'guardian-coil', n: 'Защитное кольцо', en: 'Guardian Coil',
      acts: [{ id: 'guardian-coil', n: 'Защитное кольцо', cost: 'reaction', when: ['damage', 'ally-damage'], if: 'act:tentacle-of-the-deeps', roll: '(step(clvl, 6:1, 10:2))d8', less: 'roll', note: 'урон вам или видимому существу в 10 футах от щупальца меньше на выпавшее' }],
    },
    {
      // Чёрные щупальца — заклинание колдуна, не в счёт известных; раз без ячейки до продолжительного отдыха;
      // накладываете — временные хиты по уровню колдуна; урон не прерывает концентрацию на нём
      id: 'grasping-tentacles', n: 'Хватающие щупальца', en: 'Grasping Tentacles',
      spells: [{ id: 'evards-black-tentacles', how: 'known', cls: WARLOCK }, { id: 'evards-black-tentacles', how: 'innate', cls: WARLOCK, use: LONG }],
      mods: [{ k: 'conc.keep', if: 'spell:evards-black-tentacles' }],
      acts: [{ id: 'grasping-tentacles', n: 'Хватающие щупальца', cost: 'free', when: 'cast', if: 'spell:evards-black-tentacles', tgt: SELF, thp: 'clvl', note: 'каждый раз, когда накладываете Чёрные щупальца' }],
      note: 'накладывая его, получаете временные хиты, равные уровню колдуна; урон не прерывает концентрацию на этом заклинании',
    },
    {
      // действием вы и до пяти согласных видимых существ в 30 футах — в водоём (пруд и больше), который видели, до мили, или в 30 футах от него
      id: 'fathomless-plunge', n: 'Бездонное погружение', en: 'Fathomless Plunge',
      acts: [{ id: 'fathomless-plunge', n: 'Бездонное погружение', cost: 'action', use: SHORT, note: 'вы и до пяти согласных видимых существ в 30 футах — телепорт до мили в виденный водоём или в 30 футах от него' }],
    },
  ],
};

/** Виды гения: id, имя, вид урона Гнева гения и Стихийного дара, свои заклинания расширенного списка на кругах 1–5. */
const GENIE_KINDS = [
  ['dao', 'Дао', 'Dao', 'blunt', ['sanctuary', 'spike-growth', 'meld-into-stone', 'stone-shape', 'wall-of-stone']],
  ['djinni', 'Джинн', 'Djinni', 'snd', ['thunderwave', 'gust-of-wind', 'wind-wall', 'greater-invisibility', 'seeming']],
  ['efreeti', 'Ифрит', 'Efreeti', 'fire', ['burning-hands', 'scorching-ray', 'fireball', 'fire-shield', 'flame-strike']],
  ['marid', 'Марид', 'Marid', 'cold', ['fog-cloud', 'blur', 'sleet-storm', 'control-water', 'cone-of-cold']],
];

/** @type {any} */
export const genie = {
  id: 'genie', n: 'Гений', en: 'The Genie', book: 'tce', page: 73, cls: WARLOCK,
  levels: { 1: ['genie-kind', 'genie-spells', 'genies-vessel'], 6: ['elemental-gift'], 10: ['sanctuary-vessel'], 14: ['limited-wish'] },
  feats: [
    {
      // вид гения: свой вид урона и свои пять заклинаний расширенного списка
      id: 'genie-kind', n: 'Вид гения', en: 'Genie Kind',
      choose: [{ id: 'genie-kind', n: 'Вид гения', from: { opts: GENIE_KINDS.map(([id, n, en, dmg, spells]) => ({ id: `genie-${id}`, n, en, data: { dmg }, spells: expandedList([/** @type {string[]} */ (spells)]) })) } }],
    },
    // общие для всех гениев: по кругу на 1–5 и Исполнение желаний на 9
    { id: 'genie-spells', n: 'Расширенный список заклинаний', en: 'Expanded Spell List', spells: expandedList([['detect-evil-and-good', 'phantasmal-force', 'create-food-and-water', 'phantasmal-killer', 'creation', 'wish']]) },
    {
      // крошечный сосуд — фокус колдуна; КД = Сл заклинаний, хиты = уровень колдуна + бонус мастерства, иммунитет к яду и психической энергии
      id: 'genies-vessel', n: 'Сосуд гения', en: "Genie's Vessel",
      acts: [
        {
          // действием войти в сосуд (цилиндр радиусом 20 футов) на часы до удвоенного бонуса мастерства; бонусным действием выйти
          id: 'bottled-respite', n: 'Сосуд гения', cost: 'action', use: LONG,
          eff: { id: 'bottled-respite', dur: 'special', end: ['rest-long', 'dead'], guests: { n: 5, feat: 'sanctuary-vessel' }, mods: [{ k: 'hd.heal.add', v: 'pb', if: 'own:sanctuary-vessel' }] },
          note: 'внутри слышите всё вокруг сосуда; выход — бонусным действием, при смерти или если сосуд разрушен',
        },
        {
          // раз в свой ход при попадании броском атаки — +бонус мастерства урона вида гения
          id: 'genies-wrath', n: 'Гнев гения', cost: 'free', when: 'my-hit', if: 'turn:own', use: { n: 1, on: 'turn' }, dmg: [{ d: 'pb', t: '$genie-kind.dmg' }],
        },
      ],
      note: 'сосуд: крошечный предмет и фокус заклинаний колдуна; КД равен Сл заклинаний, хиты — уровень колдуна + бонус мастерства; потеряли — часовой обряд на отдыхе даёт новый',
    },
    {
      // сопротивление виду урона гения; бонусным действием полёт 30 футов на 10 минут с парением, столько раз, каков бонус мастерства
      id: 'elemental-gift', n: 'Стихийный дар', en: 'Elemental Gift',
      mods: [{ k: 'res.$genie-kind.dmg' }],
      acts: [{ id: 'elemental-gift-flight', n: 'Полёт гения', cost: 'bonus', use: PB_LONG, eff: { id: 'elemental-gift-flight', dur: '10 min', mods: [{ k: 'speed.fly', v: 30 }, { k: 'hover' }] } }],
    },
    {
      id: 'sanctuary-vessel', n: 'Святилище в сосуде', en: 'Sanctuary Vessel', lifts: ['genies-vessel'],
      note: 'входя в сосуд, берёте с собой до пяти согласных видимых существ в 30 футах; бонусным действием выпускаете; кто пробыл внутри 10 минут, получает короткий отдых и прибавляет ваш бонус мастерства к вылеченному костями хитов: один раз, сколько бы костей ни потратил',
    },
    {
      // действием попросить у сосуда действие заклинания 6 круга и ниже со временем «действие» из любого списка, без требований и цены компонентов
      id: 'limited-wish', n: 'Малое желание', en: 'Limited Wish',
      acts: [{ id: 'limited-wish', n: 'Малое желание', cost: 'action', use: D4_RESTS, note: 'действие любого заклинания до 6 круга со временем накладывания «действие», без компонентов; снова — через 1к4 продолжительных отдыха, приложение бросит к4 и посчитает их' }],
    },
  ],
};

/** @type {any} */
export const undead = {
  id: 'undead', n: 'Нежить', en: 'The Undead', book: 'vrgr', page: 30, cls: WARLOCK,
  levels: { 1: ['undead-spells', 'form-of-dread'], 6: ['grave-touched'], 10: ['necrotic-husk'], 14: ['spirit-projection'] },
  feats: [
    { id: 'undead-spells', n: 'Расширенный список заклинаний', en: 'Expanded Spell List', spells: expandedList([['bane', 'false-life'], ['blindness-deafness', 'phantasmal-force'], ['phantom-steed', 'speak-with-dead'], ['death-ward', 'greater-invisibility'], ['antilife-shell', 'cloudkill']]) },
    {
      // бонусным действием на минуту: временные хиты 1к10 + уровень колдуна, иммунитет к испугу; раз в ход попадание атакой — спасбросок Мудрости, провал: испуган до конца вашего следующего хода
      id: 'form-of-dread', n: 'Облик ужаса', en: 'Form of Dread',
      acts: [
        { id: 'form-of-dread', n: 'Облик ужаса', cost: 'bonus', use: PB_LONG, tgt: SELF, thp: '1d10 + clvl', eff: { id: 'form-of-dread', dur: '1 min', mods: [{ k: 'cimm.frightened' }] } },
        { id: 'form-of-dread-fear', n: 'Облик ужаса: испуг', cost: 'free', when: 'my-hit', if: 'act:form-of-dread & turn:own', use: { n: 1, on: 'turn' }, save: { ab: 'wis' }, cond: [{ id: 'frightened', dur: 'next-turn-end' }], note: 'провал — цель испугана вами до конца вашего следующего хода' },
      ],
    },
    {
      id: 'grave-touched', n: 'Тронутый могилой', en: 'Grave Touched',
      acts: [
        { id: 'grave-touched', n: 'Тронутый могилой', cost: 'free', when: 'my-hit', if: 'turn:own & !act:form-of-dread', turnOnce: 'grave-touched', recolor: 'necro', note: 'раз в свой ход: весь урон этого попадания — некротической энергией' },
        { id: 'grave-touched-dread', n: 'Тронутый могилой: ужас', cost: 'free', when: 'my-hit', if: 'turn:own & act:form-of-dread', turnOnce: 'grave-touched', recolor: 'necro', dmg: [{ d: '1d(die)', t: 'weapon' }], note: 'раз в свой ход: весь урон этого попадания — некротической энергией, и в Облике ужаса ещё одна такая же кость урона' },
      ],
      note: 'не нужны еда, питьё и дыхание; раз в свой ход при попадании атакой можно сменить вид урона на некротическую энергию, а в Облике ужаса — ещё одна кость урона',
    },
    {
      // сопротивление некротической энергии (в Облике ужаса — иммунитет); вместо 0 хитов реакцией 1 хит и взрыв: существа на выбор в 30 футах — 2к10 + уровень колдуна некротической энергией; вы получаете истощение
      id: 'necrotic-husk', n: 'Некротическая оболочка', en: 'Necrotic Husk',
      mods: [{ k: 'res.necro' }, { k: 'imm.necro', if: 'act:form-of-dread' }],
      acts: [{ id: 'necrotic-husk', n: 'Некротическая оболочка', cost: 'reaction', when: 'zero', use: D4_RESTS, tgt: SELF, heal: '1', hook: 'zero-awake', cure: ['prone'], exh: 1, dmg: [{ d: '2d10 + clvl', t: 'necro' }], note: 'вместо 0 хитов остаётся 1; урон — существам на ваш выбор в 30 футах; вы получаете 1 степень истощения; снова — через 1к4 продолжительных отдыха, приложение бросит к4 и посчитает их' }],
    },
    {
      // действием дух выходит из тела на час (концентрация): сопротивление дробящему, колющему, рубящему; полёт = ходьба, парение; сквозь существа и предметы
      id: 'spirit-projection', n: 'Проекция духа', en: 'Spirit Projection',
      acts: [{
        id: 'spirit-projection', n: 'Проекция духа', cost: 'action', use: LONG,
        eff: { id: 'spirit-projection', dur: '1 h', conc: true, mods: [{ k: 'res.blunt' }, { k: 'res.pierce' }, { k: 'res.slash' }, { k: 'speed.fly', v: 'speed.walk' }, { k: 'hover' }], acts: [{ id: 'spirit-projection-feed', n: 'Проекция духа: напиться силой', cost: 'free', when: 'my-dmg', if: 'type:necro & act:form-of-dread & turn:own', turnOnce: 'spirit-projection-feed', drain: 'last-half', note: 'раз в свой ход, нанеся урон некротической энергией: половина этого урона вам хитами' }] },
        note: 'тело без сознания; заклинания вызова и некромантии без вербального, соматического и бесплатного материального компонента; сквозь существа и предметы как по труднопроходимой местности (закончили ход внутри — 1к10 силовым полем); в Облике ужаса раз в ход — половину нанесённого некротического урона себе хитами',
      }],
    },
  ],
};

/** Покровители других книг по порядку выхода. */
export const patronsOther = [undying, celestial, hexblade, fathomless, genie, undead];
