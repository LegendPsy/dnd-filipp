// Герой с умением расы: для проверок эффектов рас (первая часть, порция 6.5) и для общей страницы показа.

const W = [{ uid: 'w1', id: 'longsword', eq: 'main', rdy: true }, { uid: 'w2', id: 'shield', eq: 'shield' }, { uid: 'w3', id: 'dagger', rdy: true }];
/** Уровни воина. @param {number} n @param {Record<number, any>} late что раса даёт выбрать позже: уровень → выбор */
const lv = (n, late) => Array.from({ length: n }, (_, i) => ({ cls: 'fighter', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub: 'champion' } : {}), picks: { ...(i ? ([3, 5, 7].includes(i) ? { asi: { str: 1, con: 1 } } : {}) : { 'fighter-skills': ['athletics', 'perception'], 'fighter-style': ['defense'] }), ...late[i + 1] } }));

/** Воин своей расы, 9 уровень. @param {string} race @param {{sub?: string, picks?: any, late?: Record<number, any>, n?: number, state?: any, items?: any[], money?: any}} [o] @returns {any} */
export const raceHero = (race, { sub, picks = {}, late = {}, n = 9, state = {}, items = W, money } = {}) => ({
  fmt: 1, id: 'f-race', edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, who: { name: 'Странник' },
  build: { gen: 'array', base: { str: 15, dex: 14, con: 13, int: 10, wis: 12, cha: 8 }, race, ...(sub ? { sub } : {}), bg: 'soldier', picks, lv: lv(n, late) },
  state: { hp: { cur: 58, temp: 0 }, ...state }, bag: { items: structuredClone(items), ...(money ? { money } : {}) },
});

const bare = [{ uid: 'w3', id: 'dagger', rdy: true }];
/** Откровение аасимара 2022. @param {string} id */
const aasimar = (id) => () => raceHero('aasimar-2022', { picks: { 'aasimar-22-size': ['medium'] }, late: { 3: { 'celestial-revelation': [id] } } });
/** Гибрид Симиков с усилением 5 уровня. @param {string} id */
const simic = (id) => () => raceHero('simic-hybrid', { picks: { 'animal-enhancement-1': ['nimble-climber'] }, late: { 5: { 'animal-enhancement-5': [id] } } });
const lizard = () => raceHero('lizardfolk', { picks: { 'hunters-lore': ['survival', 'nature'] }, items: [...bare] });

/** Наследие дракона: вид урона и след дыхания свои. @param {string} color */
export const dragonborn = (color) => raceHero('dragonborn', { picks: { 'dragon-ancestry': [color] } });

/** Имя дела → герой, у которого оно есть. @type {Record<string, () => any>} */
export const WHO = {
  'blessing-of-the-raven-queen': () => raceHero('elf', { sub: 'shadar-kai' }), 'blessing-of-the-raven-queen-2022': () => raceHero('shadar-kai-2022'),
  'fey-step': () => raceHero('elf', { sub: 'eladrin' }), 'fey-step-2022': () => raceHero('eladrin-2022'), 'vigilant-guardian': () => raceHero('human-mark-sentinel'),
  'breath-weapon': () => dragonborn('red'),
  'tinker-toy': () => raceHero('gnome', { sub: 'rock', money: { gp: 100 } }),
  'relentless-endurance': () => raceHero('half-orc'), 'relentless-endurance-orc': () => raceHero('orc-2022'),
  'healing-hands': () => raceHero('aasimar', { sub: 'protector' }), 'healing-hands-2022': aasimar('radiant-soul-2022'),
  'radiant-soul': () => raceHero('aasimar', { sub: 'protector' }), 'radiant-soul-2022': aasimar('radiant-soul-2022'),
  'radiant-consumption': () => raceHero('aasimar', { sub: 'scourge' }), 'radiant-consumption-2022': aasimar('radiant-consumption-2022'),
  'necrotic-shroud': () => raceHero('aasimar', { sub: 'fallen' }), 'necrotic-shroud-2022': aasimar('necrotic-shroud-2022'),
  'hidden-step': () => raceHero('firbolg'), 'hidden-step-2022': () => raceHero('firbolg-2022'),
  'stones-endurance': () => raceHero('goliath'), 'stones-endurance-2022': () => raceHero('goliath-2022'),
  'cunning-artisan': lizard, 'cunning-artisan-ammo': lizard, 'hungry-jaws-thp': lizard,
  'felines-agility': () => raceHero('tabaxi', { items: bare }), 'cats-claws': () => raceHero('tabaxi', { items: bare }), 'cats-claws-2022': () => raceHero('tabaxi-2022', { items: bare }),
  'surprise-attack': () => raceHero('bugbear'), 'surprise-attack-2022': () => raceHero('bugbear-2022'),
  'fury-of-the-small': () => raceHero('goblin'), 'fury-of-the-small-2022': () => raceHero('goblin-2022'),
  'nimble-disengage': () => raceHero('goblin'), 'nimble-hide': () => raceHero('goblin'),
  'saving-face': () => raceHero('hobgoblin'), 'grovel-cower-and-beg': () => raceHero('kobold'), aggressive: () => raceHero('orc'),
  talons: () => raceHero('aarakocra', { items: bare }), 'talons-2022': () => raceHero('aarakocra-2022', { items: bare }),
  'partially-amphibious': () => raceHero('vedalken'), 'grappling-appendages-grab': simic('grappling-appendages'), 'acid-spit': simic('acid-spit'),
};
