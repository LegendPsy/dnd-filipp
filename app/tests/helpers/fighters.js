// Воины всех архетипов: для проверок их эффектов и для страницы захода 3. Устройство героя: feature-heroes.js.
const SWORD = [{ uid: 'w1', id: 'longsword', eq: 'main', rdy: true }, { uid: 'w2', id: 'shield', eq: 'shield' }, { uid: 'w3', id: 'handaxe', rdy: true, n: 2 }];
const BOW = [{ uid: 'w1', id: 'longbow', eq: 'both', rdy: true }, { uid: 'w2', id: 'arrows', n: 40 }, { uid: 'w3', id: 'shortsword', rdy: true }];
/** Выбор внутри архетипа, по уровням. @type {Record<string, Record<number, any>>} */
const OWN = {
  'battle-master': { 3: { maneuvers: ['precision-attack', 'trip-attack', 'riposte'] }, 7: { maneuvers: ['rally', 'parry'] }, 10: { maneuvers: ['menacing-attack', 'evasive-footwork'] }, 15: { maneuvers: ['disarming-attack', 'commanders-strike'] } },
  'arcane-archer': { 3: { 'arcane-shots': ['grasping-arrow', 'seeking-arrow'] }, 7: { 'arcane-shots': ['bursting-arrow'] }, 10: { 'arcane-shots': ['banishing-arrow'] }, 15: { 'arcane-shots': ['shadow-arrow'] }, 18: { 'arcane-shots': ['beguiling-arrow'] } },
  'rune-knight': { 3: { runes: ['fire-rune', 'frost-rune'] }, 7: { runes: ['hill-rune'] }, 10: { runes: ['storm-rune'] }, 15: { runes: ['stone-rune'] } },
};

/** @param {string} sub архетип @param {{n?: number, style?: string, state?: any}} [o] n — уровень, style — боевой стиль, state — что поменять в состоянии @returns {any} */
export const fighterHero = (sub, { n = 18, style = 'defense', state = {} } = {}) => ({
  fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, id: `f-fighter-${sub}`, who: { name: 'Воин' },
  build: {
    gen: 'array', base: { str: sub === 'arcane-archer' ? 10 : 15, dex: sub === 'arcane-archer' ? 15 : 12, con: 14, int: 13, wis: 10, cha: 8 }, race: 'human', bg: 'acolyte', picks: {},
    lv: Array.from({ length: n }, (_, i) => ({ cls: 'fighter', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub } : {}), picks: { ...(i ? {} : { 'fighter-skills': ['athletics', 'perception'], 'fighter-style': [style] }), ...OWN[sub]?.[i + 1] } })),
  },
  state: { hp: { cur: 90, temp: 0 }, ...state },
  bag: { items: structuredClone(sub === 'arcane-archer' ? BOW : SWORD) },
});
