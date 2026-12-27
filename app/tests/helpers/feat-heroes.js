// Герой с чертой: для проверок эффектов черт (вторая половина, порция 6.4) и для общей страницы показа.
const W = [{ uid: 'w1', id: 'longsword', eq: 'main', rdy: true }, { uid: 'w2', id: 'shield', eq: 'shield' }, { uid: 'w3', id: 'dagger', rdy: true }];
/** Черта с выбором внутри неё: [уровень, что взято]. @typedef {[number, any]} Took */
/** @param {string} cls @param {number} n @param {string} sub @param {number} at на каком уровне подкласс @param {any} first @param {Took[]} took */
const build = (cls, n, sub, at, first, took) => Array.from({ length: n }, (_, i) => { const x = took.find(([l]) => l === i + 1); return { cls, hp: i ? 'avg' : 'max', ...(i + 1 === at ? { sub } : {}), picks: i ? (x ? x[1] : [4, 6, 8, 12, 14].includes(i + 1) && cls === 'fighter' || [4, 8, 12].includes(i + 1) && cls !== 'fighter' ? { asi: { ab: { con: 2 } } } : {}) : first }; });
const base = (/** @type {string} */ id, /** @type {any} */ o) => ({ fmt: 1, id, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, who: { name: 'Искатель' }, ...o });

/** Воин 14 уровня с чертами. @param {Took[]} took @param {{race?: string, n?: number, state?: any, items?: any[]}} [o] @returns {any} */
export const featHero = (took, { race = 'human', n = 14, state = {}, items = W } = {}) => base('f-feat', {
  build: { gen: 'array', base: { str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 13 }, race, bg: 'acolyte', picks: {}, lv: build('fighter', n, 'champion', 3, { 'fighter-skills': ['athletics', 'perception'], 'fighter-style': ['defense'] }, took) },
  state: { hp: { cur: 82, temp: 0 }, ...state }, bag: { items: structuredClone(items) },
});
/** Волшебник 9 уровня с чертами. @param {Took[]} took @param {{race?: string, n?: number, state?: any}} [o] @returns {any} */
export const mageHero = (took, { race = 'human', n = 9, state = {} } = {}) => base('f-feat-mage', {
  build: { gen: 'array', base: { str: 8, dex: 14, con: 14, int: 15, wis: 12, cha: 10 }, race, bg: 'sage', picks: {}, lv: build('wizard', n, 'evocation', 2, { 'wizard-skills': ['insight', 'investigation'] }, took) },
  state: { hp: { cur: 48, temp: 0 }, prep: { wizard: ['fireball', 'magic-missile', 'burning-hands', 'chromatic-orb', 'shield'] }, book: { wizard: ['fireball', 'magic-missile', 'burning-hands', 'chromatic-orb', 'shield'] }, ...state },
  bag: { items: [{ uid: 'w1', id: 'quarterstaff', eq: 'main', rdy: true }] },
});
/** Одна черта с 4 уровня. @param {string} feat @param {any} [picks] @returns {Took[]} */
export const one = (feat, picks = {}) => [[4, { asi: { feat }, ...picks }]];
/** Черта и та, что из неё растёт. @param {string} a @param {any} pa @param {string} b @param {any} [pb] @param {number} [lv] @returns {Took[]} */
export const two = (a, pa, b, pb = {}, lv = 6) => [[4, { asi: { feat: a }, ...pa }], [lv, { asi: { feat: b }, ...pb }]];
/** Удар великанов и черта того же великана. @param {string} kind @param {string} [next] @param {string} [ab] */
export const giant = (kind, next, ab = 'con') => (next ? two('strike-of-the-giants', { 'strike-of-the-giants-kind': `giant-strike-${kind}` }, next, { asi: { feat: next, ab: { [ab]: 1 } } }) : one('strike-of-the-giants', { 'strike-of-the-giants-kind': `giant-strike-${kind}` }));
/** Наследник Внешних Планов и его ветвь. @param {string} plane @param {string} next */
export const scion = (plane, next) => two('scion-of-the-outer-planes', { 'scion-of-the-outer-planes-ab': 'scion-of-the-outer-planes-ab-cha', 'scion-of-the-outer-planes-plane': `scion-${plane}` }, next, { asi: { feat: next, ...(next === 'planar-wanderer' ? {} : { ab: { con: 1 } }) }, ...(next === 'planar-wanderer' ? { 'planar-adaptation': 'fire' } : {}) });
/** Оруженосец Соламнии и рыцарь. @param {string} [knight] */
export const knight = (knight) => (knight ? two('squire-of-solamnia', {}, knight, { asi: { feat: knight, ab: { con: 1 } } }) : one('squire-of-solamnia'));
/** Посвящённый и адепт одежд. @param {string} moon @param {string} color */
export const robes = (moon, color) => two('initiate-of-high-sorcery', { 'initiate-of-high-sorcery-ab': 'initiate-of-high-sorcery-ab-int', 'initiate-of-high-sorcery-moon': `high-sorcery-${moon}` }, `adept-of-the-${color}-robes`, {}, 8);

/** Имя дела → герой, у которого оно есть. @type {Record<string, () => any>} */
export const WHO = {
  'second-chance': () => featHero(one('second-chance', { asi: { feat: 'second-chance', ab: { con: 1 } } }), { race: 'halfling' }),
  ...Object.fromEntries(['chef-treats', 'chef-meal', 'chef-treat'].map((id) => [id, () => featHero(one('chef', { asi: { feat: 'chef', ab: { con: 1 } } }))])),
  ...Object.fromEntries(['poisoner-brew', 'poisoner-coat'].map((id) => [id, () => { const h = featHero(one('poisoner')); h.bag.money = { gp: 500 }; return h; }])),
  'telekinetic-shove': () => featHero(one('telekinetic', { asi: { feat: 'telekinetic', ab: { cha: 1 } } })),
  ...Object.fromEntries(['chromatic-infusion', 'reactive-resistance'].map((id) => [id, () => featHero(one('gift-of-the-chromatic-dragon'))])),
  'telekinetic-reprisal': () => featHero(one('gift-of-the-gem-dragon', { asi: { feat: 'gift-of-the-gem-dragon', ab: { cha: 1 } } })),
  'protective-wings': () => featHero(one('gift-of-the-metallic-dragon', { 'gift-of-the-metallic-dragon-ab': 'gift-of-the-metallic-dragon-ab-cha' })),
  'aberrant-surge': () => featHero(one('aberrant-dragonmark', { asi: { feat: 'aberrant-dragonmark', ab: { con: 1 } }, 'aberrant-dragonmark-cantrip': 'fire-bolt', 'aberrant-dragonmark-spell': 'magic-missile' })),
  'mascot-swap': () => featHero(two('strixhaven-initiate', { 'strixhaven-initiate-ab': 'strixhaven-initiate-ab-cha', 'strixhaven-initiate-college': 'strixhaven-prismari' }, 'strixhaven-mascot')),
  ...Object.fromEntries(['cloud', 'fire', 'frost', 'hill', 'stone', 'storm'].map((k) => [`giant-strike-${k}-use`, () => featHero(giant(k))])),
  'searing-ignition': () => featHero(giant('fire', 'ember-of-the-fire-giant')),
  'frigid-retaliation': () => featHero(giant('frost', 'fury-of-the-frost-giant')),
  'cloudy-escape': () => featHero(giant('cloud', 'guile-of-the-cloud-giant')),
  'stone-throw': () => featHero(giant('stone', 'keenness-of-the-stone-giant')),
  'maelstrom-aura': () => featHero(giant('storm', 'soul-of-the-storm-giant', 'cha')),
  bulwark: () => featHero(giant('hill', 'vigor-of-the-hill-giant')),
  'life-channel': () => mageHero(robes('nuitari', 'black')),
  'protective-ward': () => mageHero(robes('solinari', 'white')),
  'precise-strike-aim': () => featHero(knight()), 'precise-strike-hit': () => featHero(knight()),
  'commanding-rally': () => featHero(knight('knight-of-the-crown')), 'bolstering-rally': () => featHero(knight('knight-of-the-rose')), 'demoralizing-strike': () => featHero(knight('knight-of-the-sword')),
  'stasis-strike': () => featHero(scion('lawful', 'agent-of-order')), 'grasp-of-avarice': () => featHero(scion('evil', 'baleful-scion')),
  ...Object.fromEntries(['chaotic-flare', 'chaotic-flare-4'].map((id) => [id, () => featHero(scion('chaotic', 'cohort-of-chaos'))])),
  'soothe-pain': () => featHero(scion('good', 'righteous-heritor')),
  ...Object.fromEntries(['portal-cracker', 'portal-sense'].map((id) => [id, () => featHero(scion('outlands', 'planar-wanderer'))])),
};
