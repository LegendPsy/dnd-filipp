// Варвары всех путей, уже в Ярости: для проверок их эффектов и для страницы захода 3. Устройство героя: feature-heroes.js.
const AXES = [{ uid: 'a1', id: 'greataxe', eq: 'both', rdy: true }, { uid: 'a2', id: 'handaxe', rdy: true, n: 2 }];
/** Выбор внутри пути, по уровням. @type {Record<string, Record<number, any>>} */
const OWN = {
  'totem-warrior': { 3: { 'totem-spirit-pick': ['totem-spirit-eagle'] }, 6: { 'aspect-pick': ['aspect-eagle'] }, 14: { 'attunement-pick': ['attunement-wolf'] } },
  'storm-herald': { 3: { 'storm-env': ['storm-desert'] } },
};

/** @param {string} sub путь @param {{n?: number, picks?: Record<number, any>, state?: any, calm?: boolean, items?: any[]}} [o] n — уровень, picks — выбор пути, state — что поменять в состоянии, calm — ещё не в Ярости @returns {any} */
export const barbarianHero = (sub, { n = 14, picks = {}, state = {}, calm = false, items = AXES } = {}) => ({
  fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, id: `f-barbarian-${sub}`, who: { name: 'Варвар' },
  build: {
    gen: 'array', base: { str: 15, dex: 14, con: 13, int: 8, wis: 12, cha: 10 }, race: 'human', bg: 'acolyte', picks: {},
    lv: Array.from({ length: n }, (_, i) => ({ cls: 'barbarian', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub } : {}), picks: { ...(i ? {} : { 'barbarian-skills': ['athletics', 'perception'] }), ...OWN[sub]?.[i + 1], ...picks[i + 1] } })),
  },
  state: { hp: { cur: 90, temp: 0 }, ...(calm ? {} : { act: [{ id: 'rage', src: 'act', left: '1 min' }], res: { rage: 1 } }), ...state },
  bag: { items: structuredClone(sub === 'battlerager' ? [...items, { uid: 'a3', id: 'spiked-armor', eq: 'armor' }] : items) },
});
