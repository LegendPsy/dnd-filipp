// Жрецы и волшебники порции 5.7 (заход 3): для проверок их эффектов и для страницы захода. Устройство героя: feature-heroes.js.

/** @param {string} id @param {string} name @param {Record<string, number>} st @param {any[]} lv @param {any} state @param {any[]} items @returns {any} */
const hero = (id, name, st, lv, state, items) => ({ fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, id, who: { name }, build: { gen: 'array', base: st, race: 'human', bg: 'acolyte', picks: {}, lv }, state: { hp: { cur: 60, temp: 0 }, ...state }, bag: { items } });
const levels = (/** @type {string} */ cls, /** @type {number} */ n, /** @type {string} */ sub, /** @type {number} */ at) => Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', ...(i === at ? { sub } : {}), picks: {} }));

/** Жрец домена. @param {'forge' | 'grave' | 'order' | 'peace' | 'twilight'} dom @param {{n?: number, state?: any}} [o] */
export const domainHero = (dom, { n = 17, state = {} } = {}) => hero(`f-cl2-${dom}`, 'Жрец', { str: 14, dex: 10, con: 13, int: 8, wis: 15, cha: 12 }, levels('cleric', n, `${dom}-domain`, 0).map((x, i) => (i === 7 ? { ...x, picks: { [`${dom}-strike-pick`]: `${dom}-divine-strike` } } : x)),
  { prep: { cleric: ['cure-wounds', 'healing-word', 'bless', 'guiding-bolt', 'command', 'sanctuary'] }, ...state }, [{ uid: 'c1', id: 'mace', eq: 'main', rdy: true }, { uid: 'c2', id: 'shield', eq: 'shield' }]);

const BOOK = ['shield', 'mage-armor', 'magic-missile', 'charm-person', 'silent-image', 'fireball', 'burning-hands', 'detect-magic'];
/** Волшебник школы. @param {'abjuration' | 'conjuration' | 'divination' | 'enchantment' | 'evocation' | 'illusion'} sch @param {{n?: number, state?: any}} [o] */
export const schoolHero = (sch, { n = 14, state = {} } = {}) => hero(`f-wz2-${sch}`, 'Волшебник', { str: 8, dex: 14, con: 13, int: 15, wis: 12, cha: 10 }, levels('wizard', n, `school-of-${sch}`, 1),
  { prep: { wizard: BOOK }, book: { wizard: BOOK }, ...state }, [{ uid: 'o1', id: 'quarterstaff', eq: 'main', rdy: true }]);
/** Защита создана и цела. */
export const WARDED = { res: { 'arcane-ward': 1 } };
/** Числа знамения уже брошены. */
export const OMENS = { dice: { portent: [17, 4, 11] } };
