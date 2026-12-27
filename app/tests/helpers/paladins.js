// Паладины всех клятв: для проверок их эффектов и для страницы захода. Устройство героя: feature-heroes.js.

/** @param {number} n @param {string} sub @returns {any[]} */
const levels = (n, sub) => Array.from({ length: n }, (_, i) => ({ cls: 'paladin', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub } : {}), picks: i ? {} : { 'paladin-skills': ['athletics', 'persuasion'] } }));
/** Паладин с длинным мечом и щитом. @param {string} [sub] клятва @param {number} [n] уровень @param {any} [state] что поменять в состоянии @returns {any} */
export const paladinHero = (sub = 'oath-of-devotion', n = 20, state = {}) => ({
  fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, id: `f-paladin-${sub}`, who: { name: 'Паладин' },
  build: { gen: 'array', base: { str: 15, dex: 10, con: 13, int: 8, wis: 12, cha: 14 }, race: 'human', bg: 'acolyte', picks: {}, lv: levels(n, sub) },
  state: { hp: { cur: 90, temp: 0 }, ...state },
  bag: { items: [{ uid: 'p1', id: 'longsword', eq: 'main', rdy: true }, { uid: 'p2', id: 'shield', eq: 'shield' }] },
});
