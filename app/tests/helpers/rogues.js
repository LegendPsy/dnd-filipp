// Плуты всех архетипов: для проверок их эффектов и для страницы захода. Устройство героя: feature-heroes.js.

/** @param {number} n @param {string} sub @param {string[]} [skills] @returns {any[]} */
const levels = (n, sub, skills = ['stealth', 'acrobatics', 'insight', 'persuasion']) => Array.from({ length: n }, (_, i) => ({ cls: 'rogue', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub } : {}), picks: i ? {} : { 'rogue-skills': skills } }));
/** Плут с рапирой и коротким луком. @param {number} n уровень @param {string} sub архетип @param {any} [state] что поменять в состоянии @returns {any} */
export const rogueHero = (n = 17, sub = 'thief', state = {}) => ({
  fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, id: `f-rogue-${sub}`, who: { name: 'Плут' },
  build: { gen: 'array', base: { str: 8, dex: 15, con: 13, int: 12, wis: 14, cha: 10 }, race: 'human', bg: 'acolyte', picks: {}, lv: levels(n, sub) },
  state: { hp: { cur: 60, temp: 0 }, ...state },
  bag: { items: sub === 'soulknife' ? [] : [{ uid: 'r1', id: 'rapier', eq: 'main', rdy: true }, { uid: 'r2', id: 'shortbow', rdy: true }, { uid: 'r3', id: 'arrows', n: 20 }] },
});
