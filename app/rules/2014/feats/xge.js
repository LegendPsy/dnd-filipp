// Расовые черты «Руководства Занатара обо всём» (15). Цифры сверены с английской книгой (стр. 73–75), названия — dnd.su.

import { half, sp, spellPick, expertise } from './parts.js';

/** Расы, которые считаются эльфами, полуэльфами, людьми … для требований черт (варианты с метками Эберрона — отдельные записи рас). */
const ELF = ['elf'];
const HALF_ELF = ['half-elf', 'half-elf-mark-detection', 'half-elf-mark-storm'];
const HALF_ORC = ['half-orc', 'half-orc-mark-finding'];
const HUMAN = ['human', 'human-variant', 'human-mark-finding', 'human-mark-handling', 'human-mark-making', 'human-mark-passage', 'human-mark-sentinel'];
const GNOME = ['gnome', 'deep-gnome'];

/** Оружие дыхания: у драконорождённых Физбана свои запасы, раса у героя одна. */
const BREATH = ['breath-weapon', 'breath-weapon-chromatic', 'breath-weapon-gem', 'breath-weapon-metallic'];

/** @type {any[]} */
export const xge = [
  { id: 'bountiful-luck', n: 'Бездонная удача', en: 'Bountiful Luck', book: 'xge', page: 73, pre: { race: ['halfling'] },
    acts: [{ id: 'bountiful-luck', cost: 'reaction', when: 'other-roll', range: 30, tgt: { self: 'only' }, eff: { id: 'bountiful-luck', dur: 'next-turn-end', mods: [{ k: 'd20.reroll1.off' }] }, note: 'союзник, которого вы видите, выбросил 1 на к20 атаки, проверки или спасброска: он перебрасывает и берёт новое; до конца вашего следующего хода нельзя пользоваться своим «Везучим»' }] },
  { id: 'dragon-fear', n: 'Драконий страх', en: 'Dragon Fear', book: 'xge', page: 74, pre: { race: ['dragonborn'] }, asi: half('str', 'con', 'cha'),
    acts: [{ id: 'dragon-fear-roar', cost: 'action', pay: [{ res: BREATH }], range: 30, save: { ab: 'wis', dc: '8 + pb + mod.cha' }, cond: [{ id: 'frightened', dur: '1 min' }], note: 'вместо выдоха тратит использование Оружия дыхания; существа по выбору, которые слышат или видят вас; испуганный повторяет спасбросок, получив урон' }] },
  { id: 'dragon-hide', n: 'Драконья шкура', en: 'Dragon Hide', book: 'xge', page: 74, pre: { race: ['dragonborn'] }, asi: half('str', 'con', 'cha'),
    mods: [{ k: 'ac.calc', v: '13 + mod.dex', if: 'armor:none' }, { k: 'unarmed.die', v: 4 }, { k: 'unarmed.type.slash' }],
    note: 'щит с этим КД можно; когти — безоружные удары: рубящий урон 1к4 + модификатор Силы вместо обычного' },
  { id: 'drow-high-magic', n: 'Высшая магия дроу', en: 'Drow High Magic', book: 'xge', page: 74, pre: { race: ELF, sub: ['drow'] },
    spells: [sp('detect-magic', 'cha'), sp('levitate', 'cha', 'long'), sp('dispel-magic', 'cha', 'long')] },
  { id: 'dwarven-fortitude', n: 'Дварфийская стойкость', en: 'Dwarven Fortitude', book: 'xge', page: 74, pre: { race: ['dwarf'] }, asi: half('con'),
    acts: [{ id: 'dwarven-fortitude', cost: 'free', if: 'act:dodge', turnOnce: 'dwarven-fortitude', pay: [{ hd: 1 }], tgt: { self: 'only' }, heal: 'max(1, 1d(die) + mod.con)', note: 'вместе с действием Уклонение, одна кость хитов' }],
    note: 'совершая в бою действие Уклонение, можно потратить кость хитов: восстанавливаете выпавшее + модификатор Телосложения (минимум 1)' },
  { id: 'elven-accuracy', n: 'Эльфийская точность', en: 'Elven Accuracy', book: 'xge', page: 74, pre: { race: [...ELF, ...HALF_ELF] }, asi: half('dex', 'int', 'wis', 'cha'),
    mods: [{ k: 'third.attack', if: '!ab:str|con' }],
    note: 'атака с преимуществом с Ловкостью, Интеллектом, Мудростью или Харизмой: одну из костей можно перебросить один раз' },
  { id: 'fade-away', n: 'Исчезновение', en: 'Fade Away', book: 'xge', page: 74, pre: { race: GNOME }, asi: half('dex', 'int'),
    acts: [{ id: 'fade-away', cost: 'reaction', when: 'damage', use: { n: 1, on: 'short' }, eff: { id: 'fade-away', dur: 'next-turn-end', cond: ['invisible'], end: ['attack', 'cast-dmg', 'cast-save'] }, note: 'сразу после урона: невидимы до конца следующего хода или пока не атакуете, не нанесёте урон и не заставите кого-то спасаться' }] },
  { id: 'fey-teleportation', n: 'Телепортация фей', en: 'Fey Teleportation', book: 'xge', page: 74, pre: { race: ELF, sub: ['high'] }, asi: half('int', 'cha'),
    mods: [{ k: 'lang.sylvan' }],
    spells: [sp('misty-step', 'int', 'short')] },
  { id: 'flames-of-phlegethos', n: 'Пламя Флегетоса', en: 'Flames of Phlegethos', book: 'xge', page: 74, pre: { race: ['tiefling'] }, asi: half('int', 'cha'),
    mods: [{ k: 'dmg.reroll', v: 1, if: 'spell & type:fire' }],
    acts: [{
      id: 'flames-of-phlegethos', cost: 'free', when: 'cast-dmg', if: 'type:fire', range: 'self',
      eff: { id: 'flames-of-phlegethos', dur: 'next-turn-end', acts: [{ id: 'phlegethos-burn', n: 'Пламя Флегетоса: ответ', cost: 'free', when: 'hit-melee', range: 5, dmg: [{ d: '1d4', t: 'fire' }], note: 'существо в 5 футах попало по вам рукопашной атакой: оно получает урон огнём' }] },
      note: 'пламя вокруг вас до конца следующего хода: яркий свет 30 футов и тусклый ещё 30; вам и вашим вещам оно не вредит',
    }],
    note: 'переброшенную 1 приходится оставить; заклинание с огнём может окутать вас пламенем до конца следующего хода: яркий свет 30 футов и тусклый ещё 30, попавший по вам в рукопашную с 5 футов получает 1к4 огнём' },
  { id: 'infernal-constitution', n: 'Инфернальное телосложение', en: 'Infernal Constitution', book: 'xge', page: 75, pre: { race: ['tiefling'] }, asi: half('con'),
    mods: [{ k: 'res.cold' }, { k: 'res.poi' }, { k: 'adv.save', if: 'vs:poison' }] },
  { id: 'orcish-fury', n: 'Орочье буйство', en: 'Orcish Fury', book: 'xge', page: 75, pre: { race: HALF_ORC }, asi: half('str', 'con'),
    acts: [
      { id: 'orcish-fury-die', cost: 'free', when: 'my-hit', if: 'atk:weapon & !atk:unarmed', use: { n: 1, on: 'short' }, dmg: [{ d: '1d(die)', t: 'weapon' }], note: 'попадание простым или воинским оружием: ещё одна кость урона оружия того же вида' },
      { id: 'orcish-fury-strike', n: 'Орочье буйство: ответный удар', cost: 'reaction', when: 'kept', if: 'did:relentless-endurance', grant: { n: 1, only: 'weapon' }, note: 'сразу после «Непоколебимой стойкости»: одна атака оружием' },
    ] },
  { id: 'prodigy', n: 'Вундеркинд', en: 'Prodigy', book: 'xge', page: 75, pre: { race: [...HALF_ELF, ...HALF_ORC, ...HUMAN] },
    choose: [
      { id: 'prodigy-skill', n: 'Навык', from: { skills: 'any' } },
      { id: 'prodigy-tool', n: 'Инструмент', from: { tools: 'any' } },
      { id: 'prodigy-lang', n: 'Язык', from: { langs: 'any' } },
      expertise('prodigy-expertise'),
    ],
    note: 'компетентность — в навыке, которым вы уже владеете и в котором ещё нет удвоенного бонуса' },
  { id: 'second-chance', n: 'Второй шанс', en: 'Second Chance', book: 'xge', page: 75, pre: { race: ['halfling'] }, asi: half('dex', 'con', 'cha'),
    acts: [{ id: 'second-chance', cost: 'reaction', when: 'hit', use: { n: 1, on: ['short', 'init'] }, note: 'существо, которое вы видите, попало по вам: оно перебрасывает атаку' }] },
  { id: 'squat-nimbleness', n: 'Низкорослое проворство', en: 'Squat Nimbleness', book: 'xge', page: 75, pre: { or: [{ race: ['dwarf'] }, { size: ['small'] }] }, asi: half('str', 'dex'),
    mods: [{ k: 'speed.walk.add', v: 5 }, { k: 'adv.check', if: 'vs:grapple' }],
    choose: [{ id: 'squat-nimbleness-skill', n: 'Навык', from: { skills: ['acrobatics', 'athletics'] } }] },
  { id: 'wood-elf-magic', n: 'Магия лесных эльфов', en: 'Wood Elf Magic', book: 'xge', page: 75, pre: { race: ELF, sub: ['wood'] },
    choose: [spellPick('wood-elf-magic-cantrip', 'Заговор друида', { lists: ['druid'], lvl: [0] }, { ab: 'wis' })],
    spells: [sp('longstrider', 'wis', 'long'), sp('pass-without-trace', 'wis', 'long')] },
];
