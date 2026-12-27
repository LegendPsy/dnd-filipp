// Монахи всех путей: для проверок их эффектов и для страницы захода 3. Устройство героя: feature-heroes.js.
const STAFF = [{ uid: 'e1', id: 'quarterstaff', eq: 'main', rdy: true }, { uid: 'e2', id: 'shortsword', rdy: true }, { uid: 'e3', id: 'dart', rdy: true, n: 10 }];
const KENSEI = [{ uid: 'e1', id: 'longsword', eq: 'main', rdy: true }, { uid: 'e2', id: 'longbow', rdy: true }, { uid: 'e3', id: 'arrows', n: 40 }];

/** @param {string} sub путь @param {{n?: number, state?: any}} [o] n — уровень, state — что поменять в состоянии @returns {any} */
export const monkHero = (sub, { n = 18, state = {} } = {}) => ({
  fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, id: `f-monk-${sub}`, who: { name: 'Монах' },
  build: {
    gen: 'array', base: { str: 12, dex: 15, con: 13, int: 8, wis: 14, cha: 10 }, race: 'human', bg: 'acolyte', picks: {},
    lv: Array.from({ length: n }, (_, i) => ({ cls: 'monk', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub } : {}), ...(i === 2 && sub === 'way-of-the-kensei' ? { picks: { 'kensei-melee': ['kensei-m-longsword'], 'kensei-ranged': ['kensei-r-longbow'] } } : {}) })),
  },
  state: { hp: { cur: 70, temp: 0 }, ...state },
  bag: { items: structuredClone(sub === 'way-of-the-kensei' ? KENSEI : STAFF) },
});
