// Монахи второй порции (кэнсэй, солнечная душа, милосердие, астральное тело, восходящий дракон, дисциплины стихий): для проверок
// их эффектов и для страницы захода 3. Устройство героя: feature-heroes.js.

/** Выбор внутри традиции, по уровням. @type {Record<string, Record<number, any>>} */
const OWN = {
  'way-of-the-kensei': { 3: { 'kensei-melee': ['kensei-m-longsword'], 'kensei-ranged': ['kensei-r-longbow'], 'way-of-the-brush': ['calligraphers-supplies'] } },
  'way-of-the-four-elements': { 3: { 'elemental-disciplines': ['fangs-of-the-fire-snake'] }, 6: { 'elemental-disciplines': ['water-whip'] }, 11: { 'elemental-disciplines': ['shape-the-flowing-river'] }, 17: { 'elemental-disciplines': ['fist-of-unbroken-air'] } },
  'way-of-the-ascendant-dragon': { 3: { 'tongue-of-dragons': ['draconic'] } },
};
/** @param {string} sub традиция @param {{lvl?: number, state?: any}} [o] state — что поменять в состоянии @returns {any} */
export const monk2Hero = (sub, { lvl = 18, state = {} } = {}) => ({
  fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, id: `f-monk2-${sub}`, who: { name: 'Монах' },
  build: {
    gen: 'array', base: { str: 10, dex: 15, con: 13, int: 8, wis: 14, cha: 12 }, race: 'human', bg: 'acolyte', picks: {},
    lv: Array.from({ length: lvl }, (_, i) => ({ cls: 'monk', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub } : {}), picks: { ...(i ? {} : { 'monk-skills': ['acrobatics', 'stealth'] }), ...OWN[sub]?.[i + 1] } })),
  },
  state: { hp: { cur: 90, temp: 0 }, ...state },
  bag: { items: sub === 'way-of-the-kensei' ? [{ uid: 'm1', id: 'longsword', eq: 'main', rdy: true }, { uid: 'm2', id: 'longbow', rdy: true }, { uid: 'm3', id: 'arrows', n: 20 }] : [{ uid: 'm1', id: 'quarterstaff', eq: 'main', rdy: true }] },
});
