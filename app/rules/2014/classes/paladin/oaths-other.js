// Священные клятвы других книг редакции 2014: Клятвопреступник («Руководство мастера», стр. 97), Клятва короны
// («Руководство приключенца по Побережью Мечей», стр. 132–133), Покорение и Искупление («Руководство Занатара», стр. 37–39),
// Слава и Смотрители («Котёл Таши», стр. 53–56). Внесено заново из правил (этап F, тред «Сделать класс паладина»).
// Сверка: английский оригинал (зеркало 5etools, class-paladin.json). Русские названия — по памяти dnd.su, ждут сверки.
// Догматы клятвы — тексты, не механика.

import { PALADIN, CHANNEL, oathSpells } from './parts.js';

/** Раз до продолжительного отдыха. */
const LONG = { n: 1, on: 'long' };
/** Сопротивление дробящему, колющему и рубящему урону немагического оружия. */
const NONMAGIC_RES = ['blunt', 'pierce', 'slash'].map((t) => ({ k: `res.${t}`, if: 'vs:nonmagical' }));
/** Как изгнанный ведёт себя (Отречение от внепланарных). */
const TURNED = 'изгнан на минуту или пока не получит урон: уходит как можно дальше, не может закончить перемещение ближе 30 футов; действием только Рывок или попытка освободиться, некуда идти — Уклонение';

/** @type {any} */
export const oathbreaker = {
  id: 'oathbreaker', n: 'Клятвопреступник', en: 'Oathbreaker', book: 'dmg', page: 97, cls: PALADIN,
  levels: { 3: ['oathbreaker-spells', 'control-undead', 'dreadful-aspect'], 7: ['aura-of-hate'], 15: ['supernatural-resistance'], 20: ['dread-lord'] },
  feats: [
    { id: 'oathbreaker-spells', n: 'Заклинания клятвопреступника', en: 'Oathbreaker Spells', spells: oathSpells([['hellish-rebuke', 'inflict-wounds'], ['crown-of-madness', 'darkness'], ['animate-dead', 'bestow-curse'], ['blight', 'confusion'], ['contagion', 'dominate-person']]) },
    {
      // Действием за канал: видимая нежить в 30 футах — спасбросок Мудрости; провал — 24 часа подчиняется вам
      // (или до следующего такого канала). Нежить с показателем опасности не ниже вашего уровня паладина не поддаётся.
      id: 'control-undead', n: 'Божественный канал: Контроль нежити', en: 'Channel Divinity: Control Undead',
      acts: [{ id: 'control-undead', n: 'Контроль нежити', cost: 'action', pay: CHANNEL, range: 30, tgt: { n: 1 }, save: { ab: 'wis' }, note: 'нежить с показателем опасности не ниже вашего уровня паладина иммунна; провал — 24 часа выполняет ваши приказы или пока вы не примените этот вариант канала снова' }],
    },
    {
      // Действием за канал: выбранные существа в 30 футах, что видят вас, — спасбросок Мудрости; провал — испуганы вами минуту;
      // кто кончает ход дальше 30 футов от вас, повторяет спасбросок.
      id: 'dreadful-aspect', n: 'Божественный канал: Ужасающий облик', en: 'Channel Divinity: Dreadful Aspect',
      acts: [{ id: 'dreadful-aspect', n: 'Ужасающий облик', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis' }, cond: [{ id: 'frightened', dur: '1 min' }], note: 'испуганный, кончающий ход дальше 30 футов от вас, повторяет спасбросок' }],
    },
    {
      // Вы, исчадия и нежить в 10 футах (с 18 уровня — в 30): + модификатор Харизмы (не меньше +1) к урону рукопашным оружием.
      // Существо получает это только от одного паладина.
      id: 'aura-of-hate', n: 'Аура ненависти', en: 'Aura of Hate',
      mods: [{ k: 'dmg.melee-weapon', v: 'max(1, mod.cha)' }], note: 'то же получают исчадия и нежить в радиусе ауры (x.aura, футов); только от одного паладина',
    },
    { id: 'supernatural-resistance', n: 'Сверхъестественное сопротивление', en: 'Supernatural Resistance', mods: NONMAGIC_RES },
    {
      // Действием на минуту: аура мрака 30 футов — яркий свет становится тусклым; испуганный вами враг, начинающий ход в ауре, получает 4к10 психической энергией;
      // вы и выбранные существа в ауре в тени: полагающиеся на зрение атакуют их с помехой. Пока аура — бонусным действием тени атакуют:
      // рукопашная атака заклинанием, 3к10 + Харизма некротической энергией. Раз до продолжительного отдыха.
      id: 'dread-lord', n: 'Повелитель ужаса', en: 'Dread Lord',
      acts: [{
        id: 'dread-lord', n: 'Повелитель ужаса', cost: 'action', use: LONG, range: 'self', area: { shape: 'emanation', size: 30 },
        eff: { id: 'dread-lord', dur: '1 min', acts: [{ id: 'dread-lord-gloom', n: 'Мрак ауры', cost: 'free', tgt: { n: 1 }, dmg: [{ d: '4d10', t: 'psy' }], note: 'испуганный вами враг начинает свой ход в ауре, спасброска нет' }, { id: 'dread-lord-shadows', n: 'Удар теней', cost: 'bonus', range: 30, atk: 'melee-spell', hit: 'pb + mod.cha', dmg: [{ d: '3d10 + mod.cha', t: 'necro' }] }] },
        note: '4к10 — испуганному вами врагу, что начинает ход в ауре; яркий свет в ауре тусклый; по вам и выбранным в ауре полагающиеся на зрение атакуют с помехой',
      }],
    },
  ],
};

/** @type {any} */
export const crown = {
  id: 'oath-of-the-crown', n: 'Клятва короны', en: 'Oath of the Crown', book: 'scag', page: 132, cls: PALADIN,
  levels: { 3: ['crown-spells', 'champion-challenge', 'turn-the-tide'], 7: ['divine-allegiance'], 15: ['unyielding-spirit'], 20: ['exalted-champion'] },
  feats: [
    { id: 'crown-spells', n: 'Заклинания клятвы', en: 'Oath Spells', spells: oathSpells([['command', 'compelled-duel'], ['warding-bond', 'zone-of-truth'], ['aura-of-vitality', 'spirit-guardians'], ['banishment', 'guardian-of-faith'], ['circle-of-power', 'geas']]) },
    {
      // Бонусным действием за канал: выбранные видимые существа в 30 футах — спасбросок Мудрости; провал — не может добровольно уйти дальше 30 футов от вас.
      // Кончается, если вы недееспособны или умерли, или существо оказалось дальше 30 футов.
      id: 'champion-challenge', n: 'Божественный канал: Вызов чемпиона', en: 'Channel Divinity: Champion Challenge',
      acts: [{ id: 'champion-challenge', n: 'Вызов чемпиона', cost: 'bonus', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis' }, note: 'провалившие не могут добровольно отойти дальше 30 футов от вас' }],
    },
    {
      // Бонусным действием за канал: выбранные существа в 30 футах, что слышат вас и у кого не больше половины хитов, — 1к6 + Харизма (не меньше 1).
      id: 'turn-the-tide', n: 'Божественный канал: Переломить ход', en: 'Channel Divinity: Turn the Tide',
      acts: [{ id: 'turn-the-tide', n: 'Переломить ход', cost: 'bonus', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, tgt: { self: true, half: true }, heal: '1d6 + max(1, mod.cha)', note: 'выбранным существам в 30 футах, которые слышат вас; только тем, у кого не больше половины хитов' }],
    },
    {
      // Реакцией: существо в 5 футах получает урон — вместо него получаете вы; этот урон нельзя уменьшить или предотвратить.
      id: 'divine-allegiance', n: 'Божественная верность', en: 'Divine Allegiance',
      acts: [{ id: 'divine-allegiance', n: 'Божественная верность', cost: 'reaction', when: 'ally-damage', range: 5, takes: { flat: true }, note: 'весь урон существа в 5 футах получаете вы, уменьшить или предотвратить его нельзя: впишите, сколько приняли, и хиты снимутся сами' }],
    },
    { id: 'unyielding-spirit', n: 'Непреклонный дух', en: 'Unyielding Spirit', mods: [{ k: 'adv.save', if: 'vs:paralyzed' }, { k: 'adv.save', if: 'vs:stunned' }] },
    {
      // Действием на час: сопротивление немагическому дробящему, колющему, рубящему; союзники в 30 футах — преимущество на спасброски от смерти;
      // вы и союзники в 30 футах — преимущество на спасброски Мудрости. Кончается, если вы недееспособны или умерли. Раз до продолжительного отдыха.
      id: 'exalted-champion', n: 'Возвышенный чемпион', en: 'Exalted Champion',
      acts: [{ id: 'exalted-champion', n: 'Возвышенный чемпион', cost: 'action', use: LONG, range: 'self', eff: { id: 'exalted-champion', dur: '1 h', end: 'incapacitated', mods: [...NONMAGIC_RES, { k: 'adv.save-wis' }] }, note: 'союзники в 30 футах: преимущество на спасброски Мудрости и от смерти; кончается, если вы недееспособны' }],
    },
  ],
};

/** @type {any} */
export const conquest = {
  id: 'oath-of-conquest', n: 'Клятва покорения', en: 'Oath of Conquest', book: 'xge', page: 37, cls: PALADIN,
  levels: { 3: ['conquest-spells', 'conquering-presence', 'conquest-guided-strike'], 7: ['aura-of-conquest'], 15: ['scornful-rebuke'], 20: ['invincible-conqueror'] },
  feats: [
    { id: 'conquest-spells', n: 'Заклинания клятвы', en: 'Oath Spells', spells: oathSpells([['armor-of-agathys', 'command'], ['hold-person', 'spiritual-weapon'], ['bestow-curse', 'fear'], ['dominate-beast', 'stoneskin'], ['cloudkill', 'dominate-person']]) },
    {
      // Действием за канал: выбранные видимые существа в 30 футах — спасбросок Мудрости; провал — испуганы вами минуту,
      // повторяют спасбросок в конце каждого своего хода.
      id: 'conquering-presence', n: 'Божественный канал: Покоряющее присутствие', en: 'Channel Divinity: Conquering Presence',
      acts: [{ id: 'conquering-presence', n: 'Покоряющее присутствие', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis' }, cond: [{ id: 'frightened', dur: '1 min' }], note: 'испуганный повторяет спасбросок в конце каждого своего хода' }],
    },
    {
      // За канал +10 к своему броску атаки — после броска, пока не ясно, попали или нет.
      id: 'conquest-guided-strike', n: 'Божественный канал: Направленный удар', en: 'Channel Divinity: Guided Strike',
      acts: [{ id: 'conquest-guided-strike', n: 'Направленный удар', cost: 'free', when: ['attack', 'miss'], pay: CHANNEL, roll: '10', hook: 'add-to-roll', note: '+10 к своему броску атаки после броска, пока не ясен итог' }],
    },
    {
      // Пока вы не недееспособны, аура 10 футов (с 18 уровня — 30), не за полное укрытие: испуганный вами в ней — скорость 0,
      // начинает там ход — психическая энергия, равная половине уровня паладина.
      id: 'aura-of-conquest', n: 'Аура покорения', en: 'Aura of Conquest',
      acts: [{ id: 'aura-of-conquest', n: 'Аура покорения', cost: 'free', when: 'turn-start', if: '!cond:incapacitated', dmg: [{ d: 'clvl / 2', t: 'psy' }], note: 'испуганному вами существу, которое начинает ход в ауре (10 футов, с 18 уровня 30; не за полным укрытием); его скорость там 0' }],
    },
    {
      // Существо попало по вам атакой — получает психическую энергию, равную модификатору Харизмы (не меньше 1), если вы не недееспособны.
      id: 'scornful-rebuke', n: 'Презрительный упрёк', en: 'Scornful Rebuke',
      acts: [{ id: 'scornful-rebuke', n: 'Презрительный упрёк', cost: 'free', when: 'hit', if: '!cond:incapacitated', dmg: [{ d: 'max(1, mod.cha)', t: 'psy' }], note: 'атаковавшему; если вы не недееспособны' }],
    },
    {
      // Действием на минуту: сопротивление всему урону; Атака даёт ещё одну атаку; рукопашные атаки оружием критические на 19–20.
      // Раз до продолжительного отдыха.
      id: 'invincible-conqueror', n: 'Непобедимый покоритель', en: 'Invincible Conqueror',
      acts: [{ id: 'invincible-conqueror', n: 'Непобедимый покоритель', cost: 'action', use: LONG, range: 'self', eff: { id: 'invincible-conqueror', dur: '1 min', mods: [{ k: 'res.all' }, { k: 'attacks', v: 3 }, { k: 'crit.range', v: 19, if: 'atk:melee & atk:weapon' }] }, note: 'атак за действие Атака на одну больше (с Дополнительной атакой паладина — три)' }],
    },
  ],
};

/** @type {any} */
export const redemption = {
  id: 'oath-of-redemption', n: 'Клятва искупления', en: 'Oath of Redemption', book: 'xge', page: 38, cls: PALADIN,
  levels: { 3: ['redemption-spells', 'emissary-of-peace', 'rebuke-the-violent'], 7: ['aura-of-the-guardian'], 15: ['protective-spirit'], 20: ['emissary-of-redemption'] },
  feats: [
    { id: 'redemption-spells', n: 'Заклинания клятвы', en: 'Oath Spells', spells: oathSpells([['sanctuary', 'sleep'], ['calm-emotions', 'hold-person'], ['counterspell', 'hypnotic-pattern'], ['otilukes-resilient-sphere', 'stoneskin'], ['hold-monster', 'wall-of-force']]) },
    {
      // Бонусным действием за канал: +5 к проверкам Харизмы (Убеждение) на 10 минут.
      id: 'emissary-of-peace', n: 'Божественный канал: Посланник мира', en: 'Channel Divinity: Emissary of Peace', where: ['talk'],
      acts: [{ id: 'emissary-of-peace', n: 'Посланник мира', cost: 'bonus', pay: CHANNEL, range: 'self', eff: { id: 'emissary-of-peace', dur: '10 min', mods: [{ k: 'skill.persuasion', v: 5 }] } }],
    },
    {
      // Реакцией за канал: атакующий в 30 футах только что нанёс урон атакой не вам — спасбросок Мудрости;
      // провал — излучение, равное нанесённому урону; успех — половина.
      id: 'rebuke-the-violent', n: 'Божественный канал: Упрёк жестоким', en: 'Channel Divinity: Rebuke the Violent',
      acts: [{ id: 'rebuke-the-violent', n: 'Упрёк жестоким', cost: 'reaction', when: 'ally-damage', pay: CHANNEL, range: 30, tgt: { n: 1 }, save: { ab: 'wis', half: true }, note: 'атакующий в 30 футах сразу после урона атакой по другому существу (не вам); провал — урон излучением, сколько он нанёс той атакой, успех — половина; число скажет мастер' }],
    },
    {
      // Реакцией: существо в 10 футах (с 18 уровня — в 30) получает урон — получаете его вы; другие эффекты урона не переходят, уменьшить нельзя.
      id: 'aura-of-the-guardian', n: 'Аура стража', en: 'Aura of the Guardian',
      acts: [{ id: 'aura-of-the-guardian', n: 'Аура стража', cost: 'reaction', when: 'ally-damage', takes: { flat: true }, note: 'существо в 10 футах (с 18 уровня в 30); переходит только урон, уменьшить или предотвратить его нельзя: впишите, сколько приняли, и хиты снимутся сами' }],
    },
    {
      // Кончаете ход в бою с хитами меньше половины и не недееспособны — восстанавливаете 1к6 + половину уровня паладина.
      id: 'protective-spirit', n: 'Защищающий дух', en: 'Protective Spirit',
      acts: [{ id: 'protective-spirit', n: 'Защищающий дух', cost: 'free', when: 'turn-end', if: 'turn:fight & hp:under & !cond:incapacitated', turnOnce: 'protective-spirit', tgt: { self: 'only' }, heal: '1d6 + clvl / 2', note: 'в бою, хитов меньше половины, вы не недееспособны' }],
    },
    {
      // Сопротивление всему урону от других существ; попавший по вам атакой получает излучение — половину урона, что вы получили.
      // Вы атакуете существо, накладываете на него заклинание или раните его — против него обе выгоды пропадают до продолжительного отдыха.
      id: 'emissary-of-redemption', n: 'Посланник искупления', en: 'Emissary of Redemption',
      mods: [{ k: 'res.all', if: 'vs:unharmed' }],
      acts: [{ id: 'emissary-of-redemption', n: 'Посланник искупления', cost: 'free', when: 'hit', note: 'атаковавшему — излучение, половина урона, что вы получили от этой атаки; против существа, которое вы атаковали, заколдовали или ранили, обе выгоды не действуют до продолжительного отдыха' }],
      note: 'сопротивление — только к урону от других существ',
    },
  ],
};

/** @type {any} */
export const glory = {
  id: 'oath-of-glory', n: 'Клятва славы', en: 'Oath of Glory', book: 'tce', page: 53, cls: PALADIN,
  levels: { 3: ['glory-spells', 'inspiring-smite', 'peerless-athlete'], 7: ['aura-of-alacrity'], 15: ['glorious-defense'], 20: ['living-legend'] },
  feats: [
    { id: 'glory-spells', n: 'Заклинания клятвы', en: 'Oath Spells', spells: oathSpells([['guiding-bolt', 'heroism'], ['enhance-ability', 'magic-weapon'], ['haste', 'protection-from-energy'], ['compulsion', 'freedom-of-movement'], ['commune', 'flame-strike']]) },
    {
      // Сразу после урона Божественной карой бонусным действием за канал: 2к8 + уровень паладина временных хитов,
      // поделить между выбранными существами в 30 футах (можно и себе).
      id: 'inspiring-smite', n: 'Божественный канал: Вдохновляющая кара', en: 'Channel Divinity: Inspiring Smite',
      acts: [{ id: 'inspiring-smite', n: 'Вдохновляющая кара', cost: 'bonus', pay: CHANNEL, range: 30, tgt: { self: true, many: true, share: true }, thp: '2d8 + clvl', note: 'сразу после урона Божественной карой; временные хиты делите между выбранными существами в 30 футах как угодно, себе тоже' }],
    },
    {
      // Бонусным действием за канал на 10 минут: преимущество на Атлетику и Акробатику; переносите, толкаете, тянете и поднимаете вдвое больше;
      // прыжки в длину и высоту на 10 футов дальше (за счёт перемещения).
      id: 'peerless-athlete', n: 'Божественный канал: Непревзойдённый атлет', en: 'Channel Divinity: Peerless Athlete',
      acts: [{ id: 'peerless-athlete', n: 'Непревзойдённый атлет', cost: 'bonus', pay: CHANNEL, range: 'self', eff: { id: 'peerless-athlete', dur: '10 min', mods: [{ k: 'adv.skill-athletics' }, { k: 'adv.skill-acrobatics' }, { k: 'carry.mul', v: 2 }, { k: 'say.speed', v: 'прыжки в длину и в высоту на 10 футов дальше' }] }, note: 'прыжки в длину и в высоту на 10 футов дальше (тратят перемещение как обычно)' }],
    },
    {
      // Скорость ходьбы +10 футов; союзник, начинающий ход в 5 футах от вас (с 18 уровня — в 10), получает +10 к ходьбе до конца хода, если вы не недееспособны.
      id: 'aura-of-alacrity', n: 'Аура быстроты', en: 'Aura of Alacrity',
      mods: [{ k: 'speed.walk.add', v: 10 }, { k: 'x.glory_aura', v: 'step(clvl, 7:5, 18:10)' }],
      note: 'союзник, начинающий ход в x.glory_aura футах от вас, получает +10 футов к ходьбе до конца хода',
    },
    {
      // Реакцией: по вам или видимому существу в 10 футах попали броском атаки — + Харизма (не меньше +1) к КД против этой атаки;
      // промах — одна атака оружием по атакующему той же реакцией, если он в досягаемости. Раз модификатор Харизмы (не меньше одного), до продолжительного отдыха.
      id: 'glorious-defense', n: 'Славная защита', en: 'Glorious Defense',
      acts: [{ id: 'glorious-defense', n: 'Славная защита', cost: 'reaction', when: ['hit', 'ally-hit'], range: 10, use: { n: 'max(1, mod.cha)', on: 'long' }, roll: 'max(1, mod.cha)', grant: { n: 1, only: 'weapon' }, note: 'прибавка к КД цели против этой атаки; промах — атака оружием по атакующему той же реакцией' }],
    },
    {
      // Бонусным действием на минуту: преимущество на все проверки Харизмы; раз в свой ход промах атакой оружием можно сделать попаданием;
      // проваленный спасбросок — реакцией перебросить (берёте новый). Раз до продолжительного отдыха или за ячейку 5 круга.
      id: 'living-legend', n: 'Живая легенда', en: 'Living Legend',
      acts: [{ id: 'living-legend', n: 'Живая легенда', cost: 'bonus', use: LONG, payAlt: [{ slot: 5 }], range: 'self', eff: {
        id: 'living-legend', dur: '1 min', mods: [{ k: 'adv.check-cha' }],
        acts: [
          { id: 'living-legend-hit', n: 'Легендарное попадание', cost: 'free', when: 'miss', if: 'turn:own & atk:weapon', use: { n: 1, on: 'turn' }, hook: 'roll-twenty', note: 'раз в свой ход промах атакой оружием становится попаданием (не критическим)' },
          { id: 'living-legend-save', n: 'Легендарная стойкость', cost: 'reaction', when: 'fail-save', hook: 'reroll-fail', note: 'перебросить проваленный спасбросок; новый результат обязателен' },
        ],
      }, note: 'раз в свой ход промах атакой оружием становится попаданием; проваленный спасбросок — реакцией переброс' }],
    },
  ],
};

/** @type {any} */
export const watchers = {
  id: 'oath-of-the-watchers', n: 'Клятва смотрителей', en: 'Oath of the Watchers', book: 'tce', page: 55, cls: PALADIN,
  levels: { 3: ['watchers-spells', 'watchers-will', 'abjure-the-extraplanar'], 7: ['aura-of-the-sentinel'], 15: ['vigilant-rebuke'], 20: ['mortal-bulwark'] },
  feats: [
    { id: 'watchers-spells', n: 'Заклинания клятвы', en: 'Oath Spells', spells: oathSpells([['alarm', 'detect-magic'], ['moonbeam', 'see-invisibility'], ['counterspell', 'nondetection'], ['aura-of-purity', 'banishment'], ['hold-monster', 'scrying']]) },
    {
      // Действием за канал на минуту: вы и выбранные видимые существа в 30 футах (сколько модификатор Харизмы, не меньше одного) —
      // преимущество на спасброски Интеллекта, Мудрости и Харизмы.
      id: 'watchers-will', n: 'Божественный канал: Воля смотрителя', en: "Channel Divinity: Watcher's Will",
      acts: [{ id: 'watchers-will', n: 'Воля смотрителя', cost: 'action', pay: CHANNEL, range: 30, tgt: { n: 'max(1, mod.cha)', self: true }, eff: { id: 'watchers-will', dur: '1 min', mods: [{ k: 'adv.save-int' }, { k: 'adv.save-wis' }, { k: 'adv.save-cha' }] }, note: 'вы и выбранные существа: столько, каков модификатор Харизмы (не меньше одного)' }],
    },
    {
      // Действием за канал: аберрации, небожители, элементали, феи и исчадия в 30 футах, что слышат вас, — спасбросок Мудрости; провал — изгнаны.
      id: 'abjure-the-extraplanar', n: 'Божественный канал: Отречение от внепланарных', en: 'Channel Divinity: Abjure the Extraplanar',
      acts: [{ id: 'abjure-the-extraplanar', n: 'Отречение от внепланарных', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis' }, note: `аберрации, небожители, элементали, феи и исчадия; ${TURNED}` }],
    },
    {
      // Пока не недееспособны: вы и выбранные существа в 10 футах (с 18 уровня — в 30) получаете к инициативе бонус мастерства.
      id: 'aura-of-the-sentinel', n: 'Аура часового', en: 'Aura of the Sentinel',
      mods: [{ k: 'init', v: 'pb', if: '!cond:incapacitated' }], note: 'то же получают выбранные существа в радиусе ауры (x.aura, футов)',
    },
    {
      // Реакцией: вы или видимое существо в 30 футах преуспели в спасброске Интеллекта, Мудрости или Харизмы —
      // заставившему спасаться 2к8 + Харизма силовым полем.
      id: 'vigilant-rebuke', n: 'Бдительный упрёк', en: 'Vigilant Rebuke',
      acts: [{ id: 'vigilant-rebuke', n: 'Бдительный упрёк', cost: 'reaction', when: 'ally-save', range: 30, tgt: { n: 1 }, dmg: [{ d: '2d8 + mod.cha', t: 'force' }], note: 'после успешного спасброска Интеллекта, Мудрости или Харизмы — тому, кто заставил спасаться' }],
    },
    {
      // Бонусным действием на минуту: истинное зрение 120 футов; преимущество на атаки по аберрациям, небожителям, элементалям, феям и исчадиям;
      // попали атакой и ранили — цель делает спасбросок Харизмы, провал — изгнана в родной план (успех — 24 часа так нельзя).
      // Раз до продолжительного отдыха или за ячейку 5 круга.
      id: 'mortal-bulwark', n: 'Оплот смертных', en: 'Mortal Bulwark',
      acts: [{ id: 'mortal-bulwark', n: 'Оплот смертных', cost: 'bonus', use: LONG, payAlt: [{ slot: 5 }], range: 'self', eff: { id: 'mortal-bulwark', dur: '1 min', mods: [{ k: 'sense.truesight', v: 120 }, { k: 'adv.attack', if: 'target:aberration|celestial|elemental|fey|fiend' }],
        acts: [{ id: 'mortal-bulwark-banish', n: 'Изгнать ударом', cost: 'free', when: 'my-hit', tgt: { n: 1 }, save: { ab: 'cha' }, note: 'атака ранила существо; провал — изгнано в родной план, если сейчас не в нём; успех — 24 часа изгнать этим умением нельзя' }] }, note: 'попали атакой и ранили — цель спасается Харизмой от изгнания в родной план; успех — 24 часа так нельзя' }],
    },
  ],
};

/** Клятвы других книг по порядку: DMG, SCAG, XGE, TCE. */
export const oathsOther = [oathbreaker, crown, conquest, redemption, glory, watchers];
