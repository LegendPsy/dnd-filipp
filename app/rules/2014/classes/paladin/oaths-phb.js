// Священные клятвы «Книги игрока» 2014: Преданность (SRD 5.1), Древние, Мщение (стр. 85–88).
// Внесено заново из правил (этап F, тред «Сделать класс паладина»). Сверка: английский оригинал PHB 2014 (Преданность — SRD 5.1;
// зеркало 5etools, class-paladin.json). Русские названия — по памяти dnd.su, ждут сверки. Догматы клятвы — тексты, не механика.

import { PALADIN, CHANNEL, oathSpells } from './parts.js';

/** Раз до продолжительного отдыха. */
const LONG = { n: 1, on: 'long' };
/** Пока паладин в сознании (ауры). */
const AWAKE = '!cond:unconscious';
/** Те, от кого защищает «Защита от зла и добра». */
const OUTSIDERS = 'target:aberration|celestial|elemental|fey|fiend|undead';
/** Как изгнанный канал ведёт себя (Изгнание неверных, Изгнание нечестивых). */
const TURNED = 'изгнан на минуту или пока не получит урон: уходит как можно дальше, не подходит ближе 30 футов, без реакций; действием только Рывок или попытка освободиться, некуда идти — Уклонение';

/** @type {any} */
export const devotion = {
  id: 'oath-of-devotion', n: 'Клятва преданности', en: 'Oath of Devotion', book: 'phb', page: 85, srd: true, cls: PALADIN,
  levels: { 3: ['devotion-spells', 'sacred-weapon', 'turn-the-unholy'], 7: ['aura-of-devotion'], 15: ['purity-of-spirit'], 20: ['holy-nimbus'] },
  feats: [
    { id: 'devotion-spells', n: 'Заклинания клятвы', en: 'Oath Spells', spells: oathSpells([['protection-from-evil-and-good', 'sanctuary'], ['lesser-restoration', 'zone-of-truth'], ['beacon-of-hope', 'dispel-magic'], ['freedom-of-movement', 'guardian-of-faith'], ['commune', 'flame-strike']]) },
    {
      // Действием за канал: оружие в руке на минуту — + модификатор Харизмы к атакам им (не меньше +1), свет 20/20 футов, становится магическим.
      id: 'sacred-weapon', n: 'Божественный канал: Священное оружие', en: 'Channel Divinity: Sacred Weapon',
      acts: [{ id: 'sacred-weapon', n: 'Священное оружие', cost: 'action', pay: CHANNEL, eff: { id: 'sacred-weapon', dur: '1 min', end: 'unconscious', weapon: {}, mods: [{ k: 'atk.weapon', v: 'max(1, mod.cha)' }, { k: 'atk.magic' }] }, note: 'только этим оружием; яркий свет 20 футов и тусклый ещё 20; кончается, если выпустили оружие или потеряли сознание, или по желанию в свой ход' }],
    },
    {
      // Действием за канал: исчадия и нежить в 30 футах, что видят или слышат вас, — спасбросок Мудрости; провал — изгнаны.
      id: 'turn-the-unholy', n: 'Божественный канал: Изгнание нечестивых', en: 'Channel Divinity: Turn the Unholy',
      acts: [{ id: 'turn-the-unholy', n: 'Изгнание нечестивых', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis' }, note: `исчадия и нежить; ${TURNED}` }],
    },
    {
      // Вы и дружественные существа в 10 футах (с 18 уровня — в 30) не могут быть очарованы, пока вы в сознании.
      id: 'aura-of-devotion', n: 'Аура преданности', en: 'Aura of Devotion',
      mods: [{ k: 'cimm.charmed', if: AWAKE }], note: 'то же получают дружественные существа в радиусе ауры (x.aura, футов)',
    },
    // Всегда под действием заклинания «Защита от зла и добра».
    { id: 'purity-of-spirit', n: 'Чистота духа', en: 'Purity of Spirit', mods: [{ k: 'dis.attacked', if: OUTSIDERS }, { k: 'cimm.charmed', if: OUTSIDERS }, { k: 'cimm.frightened', if: OUTSIDERS }], note: 'на вас всегда действует «Защита от зла и добра»: аберрации, небожители, элементали, феи, исчадия и нежить атакуют вас с помехой и не могут вас очаровать, испугать или вселиться' },
    {
      // Действием на минуту: яркий свет 30 футов и тусклый ещё 30; враг, начинающий ход в ярком свете, получает 10 излучением;
      // преимущество на спасброски от заклинаний исчадий и нежити. Раз до продолжительного отдыха.
      id: 'holy-nimbus', n: 'Святой нимб', en: 'Holy Nimbus',
      acts: [{ id: 'holy-nimbus', n: 'Святой нимб', cost: 'action', use: LONG, range: 'self', area: { shape: 'emanation', size: 30 },
        eff: {
          id: 'holy-nimbus', dur: '1 min', mods: [{ k: 'adv.save', if: 'vs:spell & target:fiend|undead' }],
          acts: [{ id: 'holy-nimbus-burn', n: 'Свет нимба жжёт', cost: 'free', tgt: { n: 1 }, dmg: [{ d: '10', t: 'rad' }], note: 'враг начинает свой ход в ярком свете нимба, спасброска нет' }],
        }, note: '10 излучением — врагу, который начинает ход в ярком свете; преимущество — на спасброски от заклинаний исчадий и нежити' }],
    },
  ],
};

/** @type {any} */
export const ancients = {
  id: 'oath-of-the-ancients', n: 'Клятва Древних', en: 'Oath of the Ancients', book: 'phb', page: 86, cls: PALADIN,
  levels: { 3: ['ancients-spells', 'natures-wrath', 'turn-the-faithless'], 7: ['aura-of-warding'], 15: ['undying-sentinel'], 20: ['elder-champion'] },
  feats: [
    { id: 'ancients-spells', n: 'Заклинания клятвы', en: 'Oath Spells', spells: oathSpells([['ensnaring-strike', 'speak-with-animals'], ['moonbeam', 'misty-step'], ['plant-growth', 'protection-from-energy'], ['ice-storm', 'stoneskin'], ['commune-with-nature', 'tree-stride']]) },
    {
      // Действием за канал: существо в 10 футах — спасбросок Силы или Ловкости (на его выбор); провал — опутано лозами,
      // в конце каждого своего хода повторяет спасбросок.
      id: 'natures-wrath', n: 'Божественный канал: Гнев природы', en: "Channel Divinity: Nature's Wrath",
      acts: [{ id: 'natures-wrath', n: 'Гнев природы', cost: 'action', pay: CHANNEL, range: 10, tgt: { n: 1 }, save: { ab: 'str' }, cond: [{ id: 'restrained' }], note: 'спасбросок Силы или Ловкости — на выбор цели; повторяет в конце каждого своего хода' }],
    },
    {
      // Действием за канал: феи и исчадия в 30 футах, что слышат вас, — спасбросок Мудрости; провал — изгнаны, истинный облик виден.
      id: 'turn-the-faithless', n: 'Божественный канал: Изгнание неверных', en: 'Channel Divinity: Turn the Faithless',
      acts: [{ id: 'turn-the-faithless', n: 'Изгнание неверных', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis' }, note: `феи и исчадия; ${TURNED}; иллюзии и превращения, скрывающие истинный облик, спадают` }],
    },
    {
      // Вы и дружественные существа в 10 футах (с 18 уровня — в 30): сопротивление урону от заклинаний.
      id: 'aura-of-warding', n: 'Аура опеки', en: 'Aura of Warding',
      mods: [{ k: 'res.all', if: 'vs:spell' }], note: 'то же получают дружественные существа в радиусе ауры (x.aura, футов)',
    },
    {
      // Хиты опустились до 0, но вы не убиты сразу — можно остаться с 1 хитом; раз до продолжительного отдыха.
      // Ещё: никаких недостатков старости, магически не стареете.
      id: 'undying-sentinel', n: 'Неумирающий часовой', en: 'Undying Sentinel',
      mods: [{ k: 'immune.aging' }],
      acts: [{ id: 'undying-sentinel', n: 'Неумирающий часовой', cost: 'auto', when: 'zero', use: LONG, hook: 'relentless', note: 'не при мгновенной смерти' }],
    },
    {
      // Действием на минуту: в начале каждого своего хода 10 хитов; заклинания паладина в 1 действие — бонусным действием;
      // враги в 10 футах — помеха на спасброски от ваших заклинаний паладина и Божественного канала. Раз до продолжительного отдыха.
      id: 'elder-champion', n: 'Древний защитник', en: 'Elder Champion',
      acts: [{ id: 'elder-champion', n: 'Древний защитник', cost: 'action', use: LONG, eff: {
        id: 'elder-champion', dur: '1 min', turn: { heal: 10 },
        acts: [{ id: 'elder-champion-swift', n: 'Бонусным действием', cost: 'free', when: 'cast', if: 'cls:paladin & time:action', alter: [{ k: 'time', v: 'bonus' }], note: 'заклинание паладина со временем «действие» — бонусным действием' }],
      }, note: 'заклинания паладина со временем «действие» — бонусным действием; враги в 10 футах спасаются с помехой от ваших заклинаний паладина и канала' }],
    },
  ],
};

/** @type {any} */
export const vengeance = {
  id: 'oath-of-vengeance', n: 'Клятва мщения', en: 'Oath of Vengeance', book: 'phb', page: 87, cls: PALADIN,
  levels: { 3: ['vengeance-spells', 'abjure-enemy', 'vow-of-enmity'], 7: ['relentless-avenger'], 15: ['soul-of-vengeance'], 20: ['avenging-angel'] },
  feats: [
    { id: 'vengeance-spells', n: 'Заклинания клятвы', en: 'Oath Spells', spells: oathSpells([['bane', 'hunters-mark'], ['hold-person', 'misty-step'], ['haste', 'protection-from-energy'], ['banishment', 'dimension-door'], ['hold-monster', 'scrying']]) },
    {
      // Действием за канал: видимое существо в 60 футах — спасбросок Мудрости (если не иммунно к испугу; исчадия и нежить — с помехой).
      // Провал — испугано минуту или пока не получит урон, скорость 0; успех — скорость вдвое меньше на минуту или до урона.
      id: 'abjure-enemy', n: 'Божественный канал: Отречение врага', en: 'Channel Divinity: Abjure Enemy',
      acts: [{ id: 'abjure-enemy', n: 'Отречение врага', cost: 'action', pay: CHANNEL, range: 60, tgt: { n: 1 }, save: { ab: 'wis' }, cond: [{ id: 'frightened', dur: '1 min' }], note: 'исчадия и нежить спасаются с помехой; провал — испуган и скорость 0; успех — скорость вдвое меньше; минута или до любого урона' }],
    },
    {
      // Бонусным действием за канал: видимое существо в 10 футах — преимущество на атаки по нему минуту или пока у него не 0 хитов или без сознания.
      id: 'vow-of-enmity', n: 'Божественный канал: Клятва вражды', en: 'Channel Divinity: Vow of Enmity',
      acts: [{ id: 'vow-of-enmity', n: 'Клятва вражды', cost: 'bonus', pay: CHANNEL, range: 10, tgt: { n: 1 }, eff: { id: 'vow-of-enmity', dur: '1 min', foe: { end: 'down' }, mods: [{ k: 'adv.attack', if: 'foe:vow-of-enmity' }] }, note: 'кончается раньше, если у цели 0 хитов или она без сознания' }],
    },
    // Попали провоцированной атакой — сразу после неё той же реакцией пройти до половины скорости, не провоцируя атак.
    { id: 'relentless-avenger', n: 'Неумолимый мститель', en: 'Relentless Avenger', mods: [{ k: 'say.opp', v: 'попали — той же реакцией пройдите до половины скорости, провоцированных атак это не вызывает' }], note: 'после попадания провоцированной атакой — до половины скорости той же реакцией, без провоцированных атак' },
    {
      // Существо под Клятвой вражды атакует — реакцией рукопашная атака оружием по нему, если оно в досягаемости.
      id: 'soul-of-vengeance', n: 'Душа мщения', en: 'Soul of Vengeance',
      acts: [{ id: 'soul-of-vengeance', n: 'Душа мщения', cost: 'reaction', when: 'foe-attacks', if: 'act:vow-of-enmity & foe:vow-of-enmity', grant: { n: 1, only: 'melee-weapon' }, note: 'рукопашная атака оружием по цели Клятвы вражды, если она в досягаемости' }],
    },
    {
      // Действием на час: крылья — скорость полёта 60 футов; аура угрозы 30 футов: враг, впервые входящий в неё или начинающий там ход в бою,
      // — спасбросок Мудрости, провал — испуган вами минуту или до урона; атаки по испуганному с преимуществом. Раз до продолжительного отдыха.
      id: 'avenging-angel', n: 'Ангел мщения', en: 'Avenging Angel',
      acts: [{ id: 'avenging-angel', n: 'Ангел мщения', cost: 'action', use: LONG, range: 'self', area: { shape: 'emanation', size: 30 },
        eff: {
          id: 'avenging-angel', dur: '1 h', mods: [{ k: 'speed.fly', v: 60 }, { k: 'adv.attack', if: 'target:angel-fear' }],
          acts: [{ id: 'avenging-angel-menace', n: 'Аура угрозы', cost: 'free', tgt: { n: 1 }, save: { ab: 'wis' }, cond: [{ id: 'frightened', dur: '1 min' }], note: 'враг впервые за бой входит в ауру или начинает в ней ход; минута или до любого урона' }],
        }, note: 'аура 30 футов: враг, впервые входящий или начинающий в ней ход в бою, спасается от испуга (минута или до урона); атаки по испуганному с преимуществом' }],
    },
  ],
};

/** Клятвы «Книги игрока» по порядку книги. */
export const oathsPhb = [devotion, ancients, vengeance];
