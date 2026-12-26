// Следопыты всех архетипов для эффектов умений (порция 3.7): один и тот же герой, меняются архетип и умения «Котла Таши».
const KIT = [{ uid: 'r1', id: 'longbow', eq: 'both', rdy: true }, { uid: 'r2', id: 'shortsword', rdy: true }, { uid: 'r3', id: 'arrows', n: 40 }];
/** @param {string} e @param {string} l */
const foe = (e, l) => ({ 'favored-enemy-type': [`favored-enemy-${e}`], 'favored-enemy-lang': [l] });
/** @param {string} t */
const land = (t) => ({ 'favored-terrain': [`favored-terrain-${t}`] });
/** Умения из книги игрока. @type {Record<number, any>} */
const BOOK = {
  1: { 'ranger-favored-enemy-pick': ['favored-enemy'], 'ranger-explorer-pick': ['natural-explorer'], ...foe('undead', 'abyssal'), ...land('forest') },
  3: { 'ranger-awareness-pick': ['primeval-awareness'] }, 6: { ...foe('dragon', 'draconic'), ...land('swamp') },
  10: { 'ranger-hide-pick': ['hide-in-plain-sight'], ...land('underdark') }, 14: foe('fiend', 'infernal'),
};
/** То же место, умения из «Котла Таши». @type {Record<number, any>} */
const TASHA = { 1: { 'ranger-favored-enemy-pick': ['favored-foe'], 'ranger-explorer-pick': ['deft-explorer'] }, 3: { 'ranger-awareness-pick': ['primal-awareness'] }, 10: { 'ranger-hide-pick': ['natures-veil'] } };
/** Выбор внутри архетипа. @type {Record<number, any>} */
const OWN = { 3: { 'hunters-prey-pick': ['colossus-slayer'] }, 7: { 'defensive-tactics-pick': ['multiattack-defense'] }, 11: { 'hunter-multiattack-pick': ['volley'] }, 15: { 'superior-hunters-defense-pick': ['stand-against-the-tide'] } };

/** @param {string} sub архетип @param {{n?: number, tasha?: boolean, state?: any}} [o] n — уровень, tasha — умения «Котла Таши» и первичный спутник @returns {any} */
export const rangerHero = (sub, { n = 15, tasha = false, state = {} } = {}) => ({
  fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, id: `f-${sub}`, who: { name: 'Следопыт' },
  build: {
    gen: 'array', base: { str: 10, dex: 15, con: 13, int: 8, wis: 14, cha: 12 }, race: 'human', bg: 'acolyte', picks: {},
    lv: Array.from({ length: n }, (_, i) => ({ cls: 'ranger', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub } : {}), picks: {
      ...(tasha ? TASHA : BOOK)[i + 1], ...(sub === 'hunter' ? OWN[i + 1] : {}), ...(i === 0 ? { 'ranger-skills': ['survival', 'nature', 'stealth'] } : {}),
      ...(i === 2 && sub === 'beast-master' ? { 'beast-master-companion-pick': [tasha ? 'primal-companion' : 'rangers-companion'] } : {}),
    } })),
  },
  state: { hp: { cur: 70, temp: 0 }, ...state }, bag: { items: structuredClone(KIT) },
});
