// ПРОБНЫЕ ГЕРОИ УРОКОВ: по одному на класс. Живут только внутри урока, в списке героев и на сервере их нет.
// Собраны честно, по правилам 2014 года (проверяет tests/rules/learn-heroes.test.js), но без лишнего: на листе мало
// плиток, и глаз сразу находит нужную.

/** @param {string} cls @param {any[]} picks выборы по уровням @param {string} sub @param {number} [at] на каком уровне подкласс */
const lv = (cls, picks, sub, at = 3) => picks.map((p, i) => ({ cls, hp: i ? 'avg' : 'max', ...(i + 1 === at ? { sub } : {}), picks: p }));
const RISE = { asi: { ab: { dex: 1, con: 1 } } };
/** Покупка характеристик: сильный, ловкий, мудрый, умный, обаятельный. */
const STR = { str: 15, dex: 13, con: 14, int: 12, wis: 10, cha: 8 }, WIS = { str: 14, dex: 10, con: 14, int: 10, wis: 15, cha: 8 };
const INT = { str: 8, dex: 14, con: 14, int: 15, wis: 10, cha: 10 }, CHA = { str: 8, dex: 14, con: 14, int: 10, wis: 10, cha: 15 };

/** @param {any} base @param {any[]} levels @param {any} state @param {any[]} items @param {any} [more] */
const hero = (base, levels, state, items, more) => ({
  fmt: 1, id: 'learn', edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, who: { name: 'Пробный герой' },
  build: { gen: 'buy', base, race: 'human', bg: 'charlatan', picks: { 'human-language': ['dwarvish'] }, lv: levels, ...more },
  state, bag: { items, money: { gp: 15 } },
});
const it = (/** @type {string} */ id, /** @type {any} */ o = {}) => ({ uid: 'l-' + id, id, ...o });

/** @type {Record<string, () => any>} */
const HEROES = {
  // чародей с кровью огня: на нём держится большинство уроков
  sorcerer: () => hero(CHA, lv('sorcerer', [
    { 'sorcerer-skills': ['arcana', 'insight'], 'sorcerer-cantrips': ['fire-bolt', 'mage-hand', 'prestidigitation', 'minor-illusion'], 'sorcerer-spells': ['chaos-bolt', 'shield'] },
    { 'sorcerer-spells': ['magic-missile'] }, { 'sorcerer-spells': ['scorching-ray'], metamagic: ['quickened', 'twinned'] },
    { 'sorcerer-cantrips': ['light'], 'sorcerer-spells': ['misty-step'], ...RISE }, { 'sorcerer-spells': ['fireball'] },
  ], 'wild-magic', 1), { hp: { cur: 32, temp: 0 }, insp: 0 },
  [it('light-crossbow'), it('bolt', { n: 20 }), it('dagger', { n: 2 }), it('component-pouch', { eq: 'belt' }), it('fine-clothes', { eq: 'worn' })],
  { race: 'tiefling', sub: 'standard', picks: {} }),
  wizard: () => hero(INT, lv('wizard', [
    { 'wizard-skills': ['arcana', 'history'], 'wizard-cantrips': ['fire-bolt', 'light', 'mage-hand'], 'wizard-spellbook': ['magic-missile', 'mage-armor', 'burning-hands', 'shield', 'detect-magic', 'identify'] },
    { 'wizard-spellbook': ['sleep', 'feather-fall'] }, { 'wizard-spellbook': ['web', 'misty-step'] },
    { 'wizard-cantrips': ['minor-illusion'], 'wizard-spellbook': ['scorching-ray', 'invisibility'], ...RISE }, { 'wizard-spellbook': ['fireball', 'haste'] },
  ], 'school-of-evocation', 2), { hp: { cur: 32, temp: 0 }, prep: { wizard: ['magic-missile', 'mage-armor', 'shield', 'web', 'misty-step', 'fireball', 'haste'] } },
  [it('quarterstaff', { eq: 'both', rdy: true }), it('spellbook'), it('component-pouch', { eq: 'belt' })]),
  cleric: () => hero(WIS, lv('cleric', [
    { 'cleric-skills': ['history', 'insight'], 'cleric-cantrips': ['sacred-flame', 'guidance', 'light'] }, {}, {}, { 'cleric-cantrips': ['mending'], ...RISE }, {}, {},
  ], 'life-domain', 1), { hp: { cur: 27, temp: 0 }, prep: { cleric: ['healing-word', 'guiding-bolt', 'shield-of-faith', 'aid', 'spiritual-weapon', 'revivify'] } },
  [it('mace', { eq: 'main', rdy: true }), it('shield', { eq: 'shield' }), it('chain-mail', { eq: 'armor' }), it('potion-of-healing', { n: 2, rdy: true }), it('emblem', { eq: 'belt' })]),
  druid: () => hero({ str: 8, dex: 14, con: 14, int: 10, wis: 15, cha: 10 }, lv('druid', [
    { 'druid-skills': ['arcana', 'animals'], 'druid-cantrips': ['druidcraft', 'produce-flame'] }, {}, {}, { 'druid-cantrips': ['guidance'], ...RISE }, {}, {},
  ], 'circle-of-the-moon', 2), { hp: { cur: 51, temp: 0 }, prep: { druid: ['cure-wounds', 'entangle', 'goodberry', 'moonbeam', 'conjure-animals', 'healing-word', 'barkskin', 'call-lightning'] } },
  [it('quarterstaff', { eq: 'both', rdy: true }), it('leather-armor', { eq: 'armor' })]),
  barbarian: () => hero({ str: 15, dex: 14, con: 14, int: 8, wis: 12, cha: 8 }, lv('barbarian', [
    { 'barbarian-skills': ['animals', 'athletics'] }, {}, { 'primal-knowledge-skill': ['intimidation'] }, RISE, {},
  ], 'berserker'), { hp: { cur: 55, temp: 0 } }, [it('greataxe', { eq: 'both', rdy: true }), it('handaxe', { n: 2, rdy: true })]),
  // воин: оружие, доспехи и волшебная вещь, на нём уроки про сумку
  fighter: () => hero(STR, lv('fighter', [
    { 'fighter-skills': ['acrobatics', 'athletics'], 'fighter-style': ['defense'] }, {}, { maneuvers: ['trip-attack', 'riposte', 'precision-attack'], 'student-of-war': 'smiths-tools' }, RISE, {},
  ], 'battle-master'), { hp: { cur: 30, temp: 0 } },
  [it('longsword', { eq: 'main', rdy: true }), it('shield', { eq: 'shield' }), it('chain-mail'), it('longbow', { rdy: true }), it('arrow', { n: 20 }), it('cloak-of-protection'), it('greatsword'), it('potion-of-healing', { n: 2, rdy: true }), it('torch', { n: 5 })]),
  monk: () => hero({ str: 10, dex: 15, con: 13, int: 8, wis: 15, cha: 10 }, lv('monk', [
    { 'monk-skills': ['acrobatics', 'athletics'], 'monk-tool-pick': 'flute' }, {}, {}, RISE, {},
  ], 'way-of-the-open-hand'), { hp: { cur: 38, temp: 0 } }, [it('quarterstaff', { eq: 'both', rdy: true })]),
  paladin: () => hero({ str: 15, dex: 10, con: 13, int: 8, wis: 10, cha: 15 }, lv('paladin', [
    { 'paladin-skills': ['athletics', 'insight'] }, { 'paladin-style': ['defense'] }, {}, RISE, {},
  ], 'oath-of-devotion'), { hp: { cur: 24, temp: 0 }, prep: { paladin: ['bless', 'shield-of-faith', 'cure-wounds', 'divine-favor'] } },
  [it('longsword', { eq: 'main', rdy: true }), it('shield', { eq: 'shield' }), it('chain-mail', { eq: 'armor' }), it('emblem', { eq: 'belt' })]),
  ranger: () => hero({ str: 8, dex: 15, con: 13, int: 10, wis: 15, cha: 8 }, lv('ranger', [
    { 'ranger-skills': ['animals', 'survival', 'insight'], 'ranger-favored-enemy-pick': 'favored-enemy', 'ranger-explorer-pick': 'natural-explorer', 'favored-enemy-type': 'favored-enemy-undead', 'favored-enemy-lang': ['abyssal'], 'favored-terrain': 'favored-terrain-forest' },
    { 'ranger-style': ['archery'], 'ranger-spells': ['hunters-mark', 'cure-wounds'] }, { 'ranger-spells': ['goodberry'], 'ranger-awareness-pick': 'primeval-awareness', 'hunters-prey-pick': 'colossus-slayer' },
    RISE, { 'ranger-spells': ['pass-without-trace'] },
  ], 'hunter'), { hp: { cur: 44, temp: 0 } }, [it('longbow', { eq: 'both', rdy: true }), it('shortsword', { rdy: true }), it('arrow', { n: 40 }), it('leather-armor', { eq: 'armor' })]),
  rogue: () => hero({ str: 8, dex: 15, con: 14, int: 14, wis: 10, cha: 10 }, lv('rogue', [
    { 'rogue-skills': ['acrobatics', 'athletics', 'insight', 'intimidation'], 'rogue-expertise-pick': ['rogue-expertise-athletics', 'rogue-expertise-acrobatics'] }, {}, {}, RISE, {},
  ], 'thief'), { hp: { cur: 38, temp: 0 } }, [it('rapier', { eq: 'main', rdy: true }), it('shortbow', { rdy: true }), it('arrow', { n: 20 }), it('leather-armor', { eq: 'armor' })]),
  bard: () => hero(CHA, lv('bard', [
    { 'bard-skills': ['persuasion', 'acrobatics', 'performance'], 'bard-cantrips': ['vicious-mockery', 'minor-illusion'], 'bard-spells': ['healing-word', 'dissonant-whispers', 'charm-person', 'faerie-fire'], 'bard-instruments-pick': ['lute', 'viol', 'drum'] },
    { 'bard-spells': ['sleep'] }, { 'bard-spells': ['invisibility'], 'bard-expertise-pick': ['bard-expertise-persuasion', 'bard-expertise-acrobatics'], 'lore-skills': ['stealth', 'arcana', 'history'] },
    { 'bard-cantrips': ['mage-hand'], 'bard-spells': ['suggestion'], ...RISE }, { 'bard-spells': ['hypnotic-pattern'] },
  ], 'lore'), { hp: { cur: 38, temp: 0 } }, [it('rapier', { eq: 'main', rdy: true }), it('lute')]),
  warlock: () => hero(CHA, lv('warlock', [
    { 'warlock-skills': ['arcana', 'history'], 'warlock-cantrips': ['eldritch-blast', 'mage-hand'], 'warlock-spells': ['hex', 'hellish-rebuke'] },
    { 'warlock-spells': ['armor-of-agathys'], invocations: ['agonizing-blast', 'mask-of-many-faces'] }, { 'warlock-spells': ['misty-step'], 'pact-boon': ['pact-of-the-blade'] },
    { 'warlock-cantrips': ['minor-illusion'], 'warlock-spells': ['invisibility'], ...RISE }, { 'warlock-spells': ['counterspell'], invocations: ['devils-sight'] },
  ], 'fiend', 1), { hp: { cur: 38, temp: 0 } }, [it('dagger', { eq: 'main', rdy: true }), it('leather-armor', { eq: 'armor' })]),
  artificer: () => hero(INT, lv('artificer', [
    { 'artificer-skills': ['arcana', 'history'], 'artificer-cantrips': ['fire-bolt', 'mending'], 'artificer-artisan-tool': 'smiths-tools' },
    { 'artificer-infusions': ['armor-of-magical-strength', 'enhanced-arcane-focus', 'enhanced-defense', 'enhanced-weapon'] }, { 'battle-smith-tools-other': 'tinkers-tools' }, RISE, {},
  ], 'battle-smith'), { hp: { cur: 38, temp: 0 }, prep: { artificer: ['cure-wounds', 'faerie-fire', 'sanctuary', 'grease'] } },
  [it('longsword', { eq: 'main', rdy: true }), it('shield', { eq: 'shield' }), it('studded-leather-armor', { eq: 'armor' }), it('smiths-tools')]),
};

/**
 * Изобретатель любой специальности и любого уровня: у специальностей свои уроки, а часть умений приходит поздно.
 * @param {string} sub @param {number} n @param {string} tool @param {string[]} prep @param {any[]} items @param {any} [state]
 */
const maker = (sub, n, tool, prep, items, state = {}) => () => hero(INT, lv('artificer', [
  { 'artificer-skills': ['arcana', 'history'], 'artificer-cantrips': ['fire-bolt', 'mending'], 'artificer-artisan-tool': 'smiths-tools' },
  { 'artificer-infusions': ['armor-of-magical-strength', 'enhanced-arcane-focus', 'enhanced-defense', 'enhanced-weapon'] },
  tool === 'smiths-tools' ? { [`${sub}-tools-other`]: 'tinkers-tools' } : {}, { asi: { ab: { int: 1, con: 1 } } }, {},
  { 'artificer-infusions': ['mind-sharpener', 'repulsion-shield'] }, {}, { asi: { ab: { int: 2 } } }, {},
  { 'artificer-infusions': ['homunculus-servant', 'spell-refueling-ring'], 'artificer-cantrips': ['light'] }, { 'spell-storing-spell': ['cure-wounds'] },
].slice(0, n), sub), { hp: { cur: 8 + 6 * n, temp: 0 }, prep: { artificer: prep }, ...state }, [...items, it(tool)]);
Object.assign(HEROES, {
  alchemist: maker('alchemist', 5, 'alchemists-supplies', ['cure-wounds', 'faerie-fire', 'sanctuary', 'grease'], [it('dagger', { eq: 'main', rdy: true }), it('studded-leather-armor', { eq: 'armor' })]),
  artillerist: maker('artillerist', 5, 'woodcarvers-tools', ['cure-wounds', 'faerie-fire', 'sanctuary', 'grease'], [it('quarterstaff', { eq: 'both', rdy: true }), it('studded-leather-armor', { eq: 'armor' })]),
  armorer: maker('armorer', 5, 'smiths-tools', ['cure-wounds', 'faerie-fire', 'sanctuary', 'grease'], [it('chain-mail', { eq: 'armor' }), it('dagger', { rdy: true })], { modes: { 'armor-model': 'guardian' }, modesOpen: ['armor-model'] }),
  // постарше: «Проблеск гениальности» приходит на 7 уровне, предмет с заклинанием на 11
  smith7: maker('battle-smith', 7, 'smiths-tools', ['cure-wounds', 'faerie-fire', 'sanctuary', 'grease'], [it('longsword', { eq: 'main', rdy: true }), it('shield', { eq: 'shield' }), it('studded-leather-armor', { eq: 'armor' })]),
  smith11: maker('battle-smith', 11, 'smiths-tools', ['cure-wounds', 'faerie-fire', 'sanctuary', 'grease'], [it('longsword', { eq: 'main', rdy: true }), it('dagger', { rdy: true }), it('shield', { eq: 'shield' }), it('studded-leather-armor', { eq: 'armor' })]),
});

/** Герой урока, каждый раз новый. @param {string} [cls] класс; пусто — чародей @returns {any} */
export const trialHero = (cls = 'sorcerer') => (HEROES[cls] || HEROES.sorcerer)();
/** Для кого есть пробный герой. */
export const TRIAL = Object.keys(HEROES);
