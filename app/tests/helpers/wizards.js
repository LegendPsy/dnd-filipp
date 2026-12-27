// Волшебники поздних традиций и трёх школ «Книги игрока»: для проверок их эффектов и для страницы захода 3. Устройство: feature-heroes.js.
const BAG = [{ uid: 'w1', id: 'rapier', eq: 'main', rdy: true }, { uid: 'w2', id: 'dagger', rdy: true }];
const BOOK = ['magic-missile', 'shield', 'mage-armor', 'feather-fall', 'thunderwave', 'detect-magic'];
/** Что вписано в книгу на уровнях дальше первого. @type {Record<number, string[]>} */
const LEARN = { 2: ['grease', 'sleep'], 3: ['shatter', 'misty-step'], 4: ['scorching-ray', 'mirror-image'], 5: ['fireball', 'haste'], 6: ['counterspell', 'slow'] };
/** Выбор внутри традиции, по уровням. @type {Record<string, Record<number, any>>} */
const OWN = {
  'school-of-transmutation': { 6: { 'transmuters-stone': ['stone-darkvision'] } },
  bladesinging: { 2: { 'bladesong-weapon': 'bladesong-rapier' } },
};

/** @param {string} sub традиция @param {{n?: number, state?: any}} [o] n — уровень, state — что поменять в состоянии @returns {any} */
export const wizardHero = (sub, { n = 18, state = {} } = {}) => ({
  fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, id: `f-wizard-${sub}`, who: { name: 'Волшебник' },
  build: {
    gen: 'array', base: { str: 8, dex: 14, con: 13, int: 15, wis: 12, cha: 10 }, race: 'human', bg: 'sage', picks: {},
    lv: Array.from({ length: n }, (_, i) => ({
      cls: 'wizard', hp: i ? 'avg' : 'max', ...(i === 1 ? { sub } : {}),
      picks: { ...(i ? {} : { 'wizard-skills': ['arcana', 'investigation'], 'wizard-cantrips': ['fire-bolt', 'mage-hand', 'light'], 'wizard-spellbook': BOOK }), ...(LEARN[i + 1] && { 'wizard-spellbook': LEARN[i + 1] }), ...OWN[sub]?.[i + 1] },
    })),
  },
  state: { hp: { cur: 70, temp: 0 }, prep: { wizard: ['magic-missile', 'shield', 'feather-fall', 'shatter', 'scorching-ray', 'fireball', 'slow', 'haste'] }, ...state },
  bag: { items: structuredClone(BAG) },
});
