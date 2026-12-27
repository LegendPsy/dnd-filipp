// Герой с особенной вещью или с чертой: для проверок их эффектов и для страницы захода 4.
/** @param {string} cls @param {number} n @param {string} sub @param {number} at @param {any} picks что взято на каком уровне @returns {any[]} */
const lv = (cls, n, sub, at, picks) => Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', ...(i === at ? { sub } : {}), picks: picks[i + 1] || {} }));
const FIRST = { 'fighter-skills': ['athletics', 'perception'], 'fighter-style': ['defense'] };
/**
 * Воин 12 уровня. @param {{items?: any[], feat?: string, race?: string, n?: number, state?: any, picks?: any}} [o] items — что в сумке первым, feat — черта с 4 уровня
 * @returns {any}
 */
export const thingHero = ({ items = [], feat = '', race = 'human', n = 12, state = {}, picks = {} } = {}) => ({
  fmt: 1, id: 'f-thing', edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, who: { name: 'Искатель' },
  build: { gen: 'array', base: { str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 13 }, race, bg: 'acolyte', picks: {}, lv: lv('fighter', n, 'champion', 2, { 1: FIRST, 4: { asi: feat ? { feat, ...picks } : { ab: { str: 2 } } } }) },
  state: { hp: { cur: 74, temp: 0 }, ...state },
  bag: { items: [...items, ...(items.some((x) => x.eq === 'main') ? [] : [{ uid: 'w1', id: 'longsword', eq: 'main', rdy: true }]), { uid: 'w2', id: 'shield', eq: 'shield' }, { uid: 'w3', id: 'dagger', rdy: true }, { uid: 'w4', id: 'healers-kit' }] },
});
/** Вещь в руках героя, настроена и заряжена. @param {string} id @param {any} [more] @returns {any} */
export const holding = (id, more = {}) => thingHero({ items: [{ uid: 't1', id, att: true, ...more }] });
