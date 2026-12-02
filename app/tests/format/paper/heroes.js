// Четыре героя на бумаге: собраны руками по правилам 2014 и бумажным правилам этой папки.
// A — тифлинг, чародей Дикой магии 2 уровня; B — драконорождённый, чародей драконьей крови 10 уровня;
// C — полуорк, воин Мастер боевых искусств 5 уровня (без магии); D — лесной эльф, друид Круга Луны 5 уровня (готовит заклинания).
// Каждый вызов даёт свежие копии, чтобы тест мог их портить.

const heroA = {
  fmt: 1, id: 'paper-a', edition: '2014', books: 'all',
  who: { name: 'Искра', align: 'cn' },
  build: {
    gen: 'buy', base: { str: 8, dex: 14, con: 14, int: 10, wis: 10, cha: 15 },
    race: 'tiefling', bg: 'charlatan', picks: {},
    lv: [
      {
        cls: 'sorcerer', hp: 'max', sub: 'wild-magic',
        picks: {
          'sorcerer-skills': ['arcana', 'persuasion'],
          'sorcerer-cantrips': ['fire-bolt', 'mage-hand', 'prestidigitation', 'mind-sliver'],
          'sorcerer-spells': ['chaos-bolt', 'shield'],
        },
      },
      { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['magic-missile'] } },
    ],
  },
  state: { hp: { cur: 11, temp: 0 }, slots: { used: { 1: 1 } }, res: { 'sorcery-points': 1, 'tides-of-chaos': 1 }, insp: 0 },
  bag: {
    items: [
      { uid: 'a1', id: 'light-crossbow' },
      { uid: 'a2', id: 'bolt', n: 20 },
      { uid: 'a3', id: 'dagger', n: 2 },
      { uid: 'a4', id: 'component-pouch', eq: 'belt' },
      { uid: 'a5', id: 'explorers-pack' },
      { uid: 'a6', id: 'fine-clothes', eq: 'worn' },
      { uid: 'a7', id: 'disguise-kit', in: 'a5' },
      { uid: 'a8', name: 'Утяжелённые кости', note: 'инструмент шарлатана' },
      { uid: 'a9', id: 'pouch' },
    ],
    money: { gp: 15 },
  },
};

const heroB = {
  fmt: 1, id: 'paper-b', edition: '2014', books: 'all',
  who: { name: 'Сайрекс', align: 'ln' },
  house: { opt: { feats: true, tce: true }, rules: { comp_no_gold: true } },
  build: {
    gen: 'array', base: { str: 10, dex: 13, con: 14, int: 12, wis: 8, cha: 15 },
    race: 'dragonborn', bg: 'sage',
    picks: { 'dragon-ancestry': 'red', 'sage-langs': ['elvish', 'primordial'] },
    lv: [
      {
        cls: 'sorcerer', hp: 'max', sub: 'draconic-bloodline',
        picks: {
          'sorcerer-skills': ['insight', 'persuasion'],
          'sorcerer-cantrips': ['fire-bolt', 'mage-hand', 'light', 'prestidigitation'],
          'sorcerer-spells': ['chromatic-orb', 'shield'],
          'draconic-ancestor': 'red',
        },
      },
      { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['magic-missile'] } },
      { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['scorching-ray'], metamagic: ['quickened', 'twinned'] } },
      { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['misty-step'], 'sorcerer-cantrips': ['minor-illusion'], asi: { ab: { cha: 2 } } } },
      { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['fireball'] }, swap: [{ c: 'sorcerer-spells', out: 'chromatic-orb', in: 'absorb-elements' }] },
      { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['counterspell'] } },
      { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['greater-invisibility'] } },
      { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['wall-of-fire'], asi: { feat: 'war-caster' } } },
      { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['summon-draconic-spirit'] } },
      { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['haste'], 'sorcerer-cantrips': ['mind-sliver'], metamagic: ['subtle'] } },
    ],
  },
  state: {
    hp: { cur: 58, temp: 0 }, slots: { used: { 1: 2, 3: 1 } }, res: { 'sorcery-points': 4, 'breath-weapon': 1 },
    conc: { id: 'haste', slot: 3 }, act: [{ id: 'haste', src: 'spell', slot: 3, left: '7 round', conc: true }], insp: 1,
  },
  bag: {
    items: [
      { uid: 'b1', id: 'quarterstaff', eq: 'main' },
      { uid: 'b2', id: 'crystal', eq: 'off' },
      { uid: 'b3', id: 'dungeoneers-pack' },
      { uid: 'b4', id: 'dagger', n: 2 },
      { uid: 'b5', id: 'ink', in: 'b3' },
      { uid: 'b6', id: 'ink-pen', in: 'b3' },
      { uid: 'b7', name: 'Маленький нож' },
      { uid: 'b8', name: 'Письмо от погибшего коллеги', in: 'b3' },
      { uid: 'b9', id: 'common-clothes', eq: 'worn' },
      { uid: 'b10', id: 'pouch' },
      { uid: 'b11', id: 'ring-of-protection', eq: 'ring1', att: true },
      { uid: 'b12', id: 'wand-of-magic-missiles', ch: 2 },
    ],
    money: { gp: 340, sp: 12 },
  },
};

const heroC = {
  fmt: 1, id: 'paper-c', edition: '2014', books: ['phb'],
  who: { name: 'Гром' },
  build: {
    gen: 'buy', base: { str: 15, dex: 14, con: 15, int: 8, wis: 10, cha: 8 },
    race: 'half-orc', bg: 'soldier',
    picks: { 'soldier-gaming': 'dice-set', 'dup-skill': ['perception'] },
    lv: [
      { cls: 'fighter', hp: 'max', picks: { 'fighter-skills': ['survival', 'insight'], 'fighter-style': 'defense' } },
      { cls: 'fighter', hp: 7 },
      { cls: 'fighter', hp: 'avg', sub: 'battle-master', picks: { maneuvers: ['precision-attack', 'trip-attack', 'riposte'], 'student-of-war': 'smiths-tools' } },
      { cls: 'fighter', hp: 4, picks: { asi: { ab: { str: 1, con: 1 } } } },
      { cls: 'fighter', hp: 'avg' },
    ],
  },
  state: {
    hp: { cur: 30, temp: 0 }, hd: { 10: 1 }, res: { 'superiority-dice': 1, 'second-wind': 1, 'action-surge': 0 }, insp: 1,
    cond: [{ id: 'prone', src: 'trip' }],
  },
  bag: {
    items: [
      { uid: 'c1', id: 'chain-mail', eq: 'armor' },
      { uid: 'c2', id: 'longsword', eq: 'main' },
      { uid: 'c3', id: 'shield', eq: 'shield' },
      { uid: 'c4', id: 'light-crossbow' },
      { uid: 'c5', id: 'bolt', n: 20 },
      { uid: 'c6', id: 'dungeoneers-pack' },
      { uid: 'c7', name: 'Знак различия', note: 'сержант' },
      { uid: 'c8', name: 'Трофей с павшего врага', note: 'обломок кинжала' },
      { uid: 'c9', id: 'dice-set' },
      { uid: 'c10', id: 'common-clothes', eq: 'worn' },
      { uid: 'c11', id: 'pouch' },
    ],
    money: { gp: 10 },
  },
};

const heroD = {
  fmt: 1, id: 'paper-d', edition: '2014', books: 'all',
  who: { name: 'Ольха', align: 'ng' },
  house: { opt: { tce: true } },
  build: {
    gen: 'roll', base: { str: 10, dex: 14, con: 14, int: 12, wis: 15, cha: 9 },
    race: 'elf', sub: 'wood', bg: 'hermit',
    picks: { 'hermit-lang': 'sylvan' },
    lv: [
      { cls: 'druid', hp: 'max', picks: { 'druid-skills': ['nature', 'animals'], 'druid-cantrips': ['produce-flame', 'shillelagh'] } },
      { cls: 'druid', hp: 'avg', sub: 'circle-of-the-moon' },
      { cls: 'druid', hp: 'avg' },
      { cls: 'druid', hp: 'avg', picks: { 'druid-cantrips': ['druidcraft'], asi: { ab: { wis: 2 } } } },
      { cls: 'druid', hp: 'avg' },
    ],
  },
  state: {
    hp: { cur: 38, temp: 0 }, slots: { used: { 1: 1, 2: 1 } }, res: { 'wild-shape': 1 },
    conc: { id: 'moonbeam', slot: 2 }, act: [{ id: 'moonbeam', src: 'spell', slot: 2, left: '8 round', conc: true }],
    form: { id: 'brown-bear', via: 'wild-shape-bonus', hp: { cur: 30, temp: 0 } },
    prep: { druid: ['healing-word', 'faerie-fire', 'entangle', 'goodberry', 'absorb-elements', 'moonbeam', 'pass-without-trace', 'call-lightning', 'conjure-animals'] },
    turn: { round: 2, init: 17 },
  },
  bag: {
    items: [
      { uid: 'd1', id: 'shield', eq: 'shield' },
      { uid: 'd2', id: 'scimitar', eq: 'main' },
      { uid: 'd3', id: 'leather-armor', eq: 'armor' },
      { uid: 'd4', id: 'explorers-pack' },
      { uid: 'd5', id: 'yew-wand' },
      { uid: 'd6', name: 'Футляр для свитков с записями', in: 'd4' },
      { uid: 'd7', id: 'blanket', in: 'd4' },
      { uid: 'd8', id: 'common-clothes', eq: 'worn' },
      { uid: 'd9', id: 'herbalism-kit' },
    ],
    money: { gp: 5 },
  },
};

/** @returns {{A:any, B:any, C:any, D:any}} */
export function paperHeroes() {
  return structuredClone({ A: heroA, B: heroB, C: heroC, D: heroD });
}
