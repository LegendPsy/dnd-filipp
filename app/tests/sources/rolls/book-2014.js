// Как по книге: числа и кости бросков по правилам 2014 года. Выписано руками из книг (PHB 2014, SRD 5.1,
// XGE, TCE, SCAG и других), а НЕ из данных приложения.
// Этот файл ничего не берёт из app/engine и app/rules: иначе проверка сверяла бы приложение с самим собой.
// Набор правил — параметр проверки: у правил 2024 будет такой же файл рядом (book-2024.js) с теми же полями.
//
// Герой h, который приходит в функции: L — уровень класса, pb — бонус мастерства, str…cha — модификаторы, max — максимум
// хитов, n — сколько потрачено (единиц, костей), slot — круг ячейки.

/** Ступени: at(5, [1, 6], [5, 8]) → 8. @param {number} L @param {...[number, any]} steps */
const at = (L, ...steps) => steps.filter(([l]) => L >= l).at(-1)?.[1];
const min1 = (/** @type {number} */ x) => Math.max(1, x);
const half = (/** @type {number} */ x) => Math.floor(x / 2);

// ——— кости классов ———
const pb = (/** @type {number} */ L) => 2 + Math.floor((L - 1) / 4);
const sneak = (/** @type {number} */ L) => Math.ceil(L / 2);
const martial = (/** @type {number} */ L) => at(L, [1, 4], [5, 6], [11, 8], [17, 10]);
const insp = (/** @type {number} */ L) => at(L, [1, 6], [5, 8], [10, 10], [15, 12]);
const song = (/** @type {number} */ L) => at(L, [2, 6], [9, 8], [13, 10], [17, 12]);
const sup = (/** @type {number} */ L) => at(L, [3, 8], [10, 10], [18, 12]);
const psi = (/** @type {number} */ L) => at(L, [3, 6], [5, 8], [11, 10], [17, 12]);
const spore = (/** @type {number} */ L) => at(L, [2, 4], [6, 6], [10, 8], [14, 10]);
const strike = (/** @type {number} */ L) => at(L, [8, 1], [14, 2]);
const arrow = (/** @type {number} */ L) => at(L, [3, 2], [18, 4]);
const giant = (/** @type {number} */ L) => at(L, [3, 6], [10, 8], [18, 10]);

/**
 * Умения с костями и числами. from — с какого уровня класса; kind — что бросается: 'dmg' урон, 'heal' лечение, 'thp'
 * временные хиты, 'die' кость к чему-то; f(h) — формула словами книги; hit — добавка к попаданию (кости удваиваются на крите);
 * arrow — перед добавкой ещё урон самой стрелы (короткий лук): броска атаки нет, а урон есть;
 * apart — урон не цели удара: на крите не удваивается; pay — что тратится: {запас: сколько} | {slot: true} | {};
 * sub — подкласс (если умение не общее); n — сколько потратить в проверке; both — с этого уровня отдельный урон получает и цель удара;
 * before — что включить до умения (или пара: что и какой у него выбор), mail — в доспехе, mode — какой режим выбран, less — кость уменьшает урон, который пришёл по герою.
 * @type {Record<string, any>}
 */
const ACTS = {
  // варвар
  'relentless-rage': { cls: 'barbarian', from: 11, save: (/** @type {any} */ h) => ['con', h.used * 5 + 10] },
  'divine-fury': { cls: 'barbarian', sub: 'zealot', from: 3, before: ['rage'], kind: 'dmg', hit: true, f: (h) => `1d6+${half(h.L)}` },
  'spirit-shield': { cls: 'barbarian', sub: 'ancestral-guardian', from: 6, before: ['rage'], kind: 'die', f: (h) => `${at(h.L, [6, 2], [10, 3], [14, 4])}d6` },
  'storm-aura-desert': { cls: 'barbarian', sub: 'storm-herald', from: 3, before: ['rage'], kind: 'dmg', f: (h) => `${at(h.L, [3, 2], [5, 3], [10, 4], [15, 5], [20, 6])}` },
  'raging-storm-desert': { cls: 'barbarian', sub: 'storm-herald', from: 14, before: ['rage'], kind: 'dmg', f: (h) => `${half(h.L)}` },
  'infectious-fury': { cls: 'barbarian', sub: 'beast', from: 10, before: ['rage'], kind: 'dmg', f: () => '2d12' },
  'bolstering-magic-slot': { cls: 'barbarian', sub: 'wild-magic-barbarian', from: 6, kind: 'die', f: () => '1d3', pay: { 'bolstering-magic': 1 } },
  'reckless-abandon': { cls: 'barbarian', sub: 'battlerager', from: 6, before: ['rage', 'reckless-attack'], kind: 'thp', f: (h) => `${min1(h.con)}` },
  'spiked-grapple': { cls: 'barbarian', sub: 'battlerager', from: 3, wear: 'spiked-armor', before: ['rage'], kind: 'dmg', f: () => '3' },
  // бард
  'song-of-rest': { cls: 'bard', from: 2, kind: 'heal', f: (h) => `1d${song(h.L)}` },
  'cutting-words': { cls: 'bard', sub: 'lore', from: 3, kind: 'die', f: (h) => `1d${insp(h.L)}`, pay: { 'bardic-inspiration': 1 } },
  'peerless-skill': { cls: 'bard', sub: 'lore', from: 14, kind: 'die', f: (h) => `1d${insp(h.L)}`, pay: { 'bardic-inspiration': 1 } },
  'mantle-of-inspiration': { cls: 'bard', sub: 'glamour', from: 3, kind: 'thp', f: (h) => `${at(h.L, [3, 5], [5, 8], [10, 11], [15, 14])}`, pay: { 'bardic-inspiration': 1 } },
  'defensive-flourish': { cls: 'bard', sub: 'swords', from: 3, kind: 'dmg', hit: true, f: (h) => `1d${insp(h.L)}`, pay: { 'bardic-inspiration': 1 } },
  'slashing-flourish': { cls: 'bard', sub: 'swords', from: 3, kind: 'dmg', hit: true, f: (h) => `1d${insp(h.L)}`, pay: { 'bardic-inspiration': 1 } },
  'mobile-flourish': { cls: 'bard', sub: 'swords', from: 3, kind: 'dmg', hit: true, f: (h) => `1d${insp(h.L)}`, pay: { 'bardic-inspiration': 1 } },
  'masters-defensive-flourish': { cls: 'bard', sub: 'swords', from: 14, kind: 'dmg', hit: true, f: () => '1d6', pay: { 'bardic-inspiration': 0 } },
  'masters-slashing-flourish': { cls: 'bard', sub: 'swords', from: 14, kind: 'dmg', hit: true, f: () => '1d6', pay: { 'bardic-inspiration': 0 } },
  'masters-mobile-flourish': { cls: 'bard', sub: 'swords', from: 14, kind: 'dmg', hit: true, f: () => '1d6', pay: { 'bardic-inspiration': 0 } },
  'psychic-blades': { cls: 'bard', sub: 'whispers', from: 3, kind: 'dmg', hit: true, f: (h) => `${at(h.L, [3, 2], [5, 3], [10, 5], [15, 8])}d6`, pay: { 'bardic-inspiration': 1 } },
  'unsettling-words': { cls: 'bard', sub: 'eloquence', from: 3, kind: 'die', f: (h) => `1d${insp(h.L)}`, pay: { 'bardic-inspiration': 1 } },
  'tales-from-beyond': { cls: 'bard', sub: 'spirits', from: 3, kind: 'die', times: (h) => (h.L >= 14 ? 2 : 1), f: (h) => `1d${insp(h.L)}`, pay: { 'bardic-inspiration': 1 } },
  // воин
  'second-wind': { cls: 'fighter', from: 1, kind: 'heal', f: (h) => `1d10+${h.L}`, pay: { 'second-wind': 1 } },
  'rallying-cry': { cls: 'fighter', sub: 'purple-dragon-knight', from: 3, kind: 'heal', before: ['second-wind'], f: (h) => `${h.L}` },
  'warding-maneuver': { cls: 'fighter', sub: 'cavalier', from: 7, kind: 'die', f: () => '1d8', pay: { 'warding-maneuver': 1 } },
  'fighting-spirit': { cls: 'fighter', sub: 'samurai', from: 3, kind: 'thp', f: (h) => `${at(h.L, [3, 5], [10, 10], [15, 15])}`, pay: { 'fighting-spirit': 1 } },
  'reclaim-potential': { cls: 'fighter', sub: 'echo-knight', from: 15, kind: 'thp', f: (h) => `2d6+${h.con}`, pay: { 'reclaim-potential': 1 } },
  'protective-field': { cls: 'fighter', sub: 'psi-warrior', from: 3, kind: 'die', f: (h) => `1d${psi(h.L)}+${h.int}`, pay: { 'psionic-energy': 1 } },
  'psionic-strike': { cls: 'fighter', sub: 'psi-warrior', from: 3, kind: 'dmg', hit: true, f: (h) => `1d${psi(h.L)}+${h.int}`, pay: { 'psionic-energy': 1 } },
  'giants-might-hit': { cls: 'fighter', sub: 'rune-knight', from: 3, before: ['giants-might'], kind: 'dmg', hit: true, f: (h) => `1d${giant(h.L)}` },
  'fire-rune': { cls: 'fighter', sub: 'rune-knight', from: 3, kind: 'dmg', hit: true, f: () => '2d6', pay: { 'fire-rune': 1 } },
  'shot-banishing-arrow': { cls: 'fighter', sub: 'arcane-archer', from: 3, kind: 'dmg', hit: true, bow: true, f: (h) => (h.L >= 18 ? '2d6' : '0'), pay: { 'arcane-shot': 1 } },
  'shot-beguiling-arrow': { cls: 'fighter', sub: 'arcane-archer', from: 3, kind: 'dmg', hit: true, bow: true, f: (h) => `${arrow(h.L)}d6`, pay: { 'arcane-shot': 1 } },
  'shot-bursting-arrow': { cls: 'fighter', sub: 'arcane-archer', from: 3, kind: 'dmg', hit: true, apart: true, bow: true, f: (h) => `${arrow(h.L)}d6`, pay: { 'arcane-shot': 1 } },
  'shot-enfeebling-arrow': { cls: 'fighter', sub: 'arcane-archer', from: 3, kind: 'dmg', hit: true, bow: true, f: (h) => `${arrow(h.L)}d6`, pay: { 'arcane-shot': 1 } },
  'shot-grasping-arrow': { cls: 'fighter', sub: 'arcane-archer', from: 3, kind: 'dmg', hit: true, bow: true, f: (h) => `${arrow(h.L)}d6`, pay: { 'arcane-shot': 1 } },
  'shot-shadow-arrow': { cls: 'fighter', sub: 'arcane-archer', from: 3, kind: 'dmg', hit: true, bow: true, f: (h) => `${arrow(h.L)}d6`, pay: { 'arcane-shot': 1 } },
  'shot-piercing-arrow': { cls: 'fighter', sub: 'arcane-archer', from: 3, kind: 'dmg', bow: true, arrow: (h) => `1d6+${h.dex}`, f: (h) => (h.L >= 18 ? '2d6' : '1d6'), pay: { 'arcane-shot': 1 } },
  'shot-seeking-arrow': { cls: 'fighter', sub: 'arcane-archer', from: 3, kind: 'dmg', bow: true, arrow: (h) => `1d6+${h.dex}`, f: (h) => (h.L >= 18 ? '2d6' : '1d6'), pay: { 'arcane-shot': 1 } },
  ...Object.fromEntries(['disarming-attack', 'distracting-strike', 'goading-attack', 'maneuvering-attack', 'menacing-attack', 'pushing-attack', 'trip-attack']
    .map((x) => [`man-${x}`, { cls: 'fighter', sub: 'battle-master', from: 3, kind: 'dmg', hit: true, f: (/** @type {any} */ h) => `1d${sup(h.L)}`, pay: { 'superiority-dice': 1 } }])),
  'man-sweeping-attack': { cls: 'fighter', sub: 'battle-master', from: 3, kind: 'dmg', hit: true, apart: true, f: (h) => `1d${sup(h.L)}`, pay: { 'superiority-dice': 1 } },
  ...Object.fromEntries(['commanders-strike', 'evasive-footwork', 'precision-attack', 'ambush', 'bait-and-switch', 'commanding-presence', 'tactical-assessment']
    .map((x) => [`man-${x}`, { cls: 'fighter', sub: 'battle-master', from: 3, kind: 'die', f: (/** @type {any} */ h) => `1d${sup(h.L)}`, pay: { 'superiority-dice': 1 } }])),
  'man-parry': { less: true, cls: 'fighter', sub: 'battle-master', from: 3, kind: 'die', f: (h) => `1d${sup(h.L)}+${h.dex}`, pay: { 'superiority-dice': 1 } },
  'man-rally': { cls: 'fighter', sub: 'battle-master', from: 3, kind: 'thp', f: (h) => `1d${sup(h.L)}+${h.cha}`, pay: { 'superiority-dice': 1 } },
  // волшебник
  'power-surge': { cls: 'wizard', sub: 'war-magic', from: 6, kind: 'dmg', f: (h) => `${half(h.L)}`, gain: ['power-surge'], pay: { 'power-surge': 1 } },
  'deflecting-shroud': { cls: 'wizard', sub: 'war-magic', from: 14, kind: 'dmg', f: (h) => `${half(h.L)}` },
  'arcane-deflection-save': { cls: 'wizard', sub: 'war-magic', from: 2, kind: 'die', f: () => '4' },
  'one-with-the-word': { less: true, before: ['manifest-mind'], cls: 'wizard', sub: 'order-of-scribes', from: 14, kind: 'die', f: () => '3d6', pay: { 'one-with-the-word': 1 } },
  'violent-attraction': { cls: 'wizard', sub: 'graviturgy-magic', from: 10, kind: 'dmg', f: () => '1d10', pay: { 'violent-attraction': 1 } },
  // друид
  'moon-heal': { cls: 'druid', sub: 'circle-of-the-moon', from: 2, kind: 'heal', beast: true, slot: 1, f: (h) => `${h.slot}d8`, pay: { slot: 1 } },
  'balm-of-the-summer-court': { cls: 'druid', sub: 'circle-of-dreams', from: 2, kind: 'heal', n: 1, f: (h) => `${h.n}d6`, thp: (h) => `${h.n}`, pay: { 'summer-balm': 1 } },
  'spirit-totem-bear': { cls: 'druid', sub: 'circle-of-the-shepherd', from: 2, kind: 'thp', f: (h) => `${5 + h.L}`, pay: { 'spirit-totem': 1 } },
  'halo-of-spores': { cls: 'druid', sub: 'circle-of-spores', from: 2, kind: 'dmg', f: (h) => `1d${spore(h.L)}` },
  'halo-of-spores-symbiotic': { cls: 'druid', sub: 'circle-of-spores', from: 2, kind: 'dmg', before: ['symbiotic-entity'], f: (h) => `2d${spore(h.L)}` },
  'symbiotic-entity': { cls: 'druid', sub: 'circle-of-spores', from: 2, kind: 'thp', f: (h) => `${4 * h.L}`, pay: (h) => (h.L >= 20 ? {} : { 'wild-shape': 1 }) },
  'cosmic-omen-weal': { cls: 'druid', sub: 'circle-of-stars', from: 6, kind: 'die', mode: ['cosmic-omen', 'weal'], f: () => '1d6', pay: { 'cosmic-omen': 1 } },
  'summon-wildfire-spirit': { cls: 'druid', sub: 'circle-of-wildfire', from: 2, kind: 'dmg', f: () => '2d6', pay: (h) => (h.L >= 20 ? {} : { 'wild-shape': 1 }) },
  'cauterizing-flames-heal': { cls: 'druid', sub: 'circle-of-wildfire', from: 10, kind: 'heal', f: (h) => `2d10+${h.wis}`, pay: { 'cauterizing-flames': 1 } },
  'cauterizing-flames-burn': { cls: 'druid', sub: 'circle-of-wildfire', from: 10, kind: 'dmg', f: (h) => `2d10+${h.wis}`, pay: { 'cauterizing-flames': 1 } },
  // жрец
  'preserve-life': { cls: 'cleric', sub: 'life-domain', from: 2, kind: 'heal', f: (h) => `${5 * h.L}`, pay: { 'channel-divinity': 1 } },
  'radiance-of-the-dawn': { cls: 'cleric', sub: 'light-domain', from: 2, kind: 'dmg', f: (h) => `2d10+${h.L}`, pay: { 'channel-divinity': 1 } },
  'wrath-of-the-storm': { cls: 'cleric', sub: 'tempest-domain', from: 1, kind: 'dmg', f: () => '2d8', pay: { 'wrath-of-the-storm': 1 } },
  'guided-strike': { cls: 'cleric', sub: 'war-domain', from: 2, kind: 'die', f: () => '10', pay: { 'channel-divinity': 1 } },
  'war-gods-blessing': { cls: 'cleric', sub: 'war-domain', from: 6, kind: 'die', f: () => '10', pay: { 'channel-divinity': 1 } },
  'touch-of-death': { cls: 'cleric', sub: 'death-domain', from: 2, kind: 'dmg', hit: true, f: (h) => `${5 + 2 * h.L}`, pay: { 'channel-divinity': 1 } },
  'balm-of-peace': { cls: 'cleric', sub: 'peace-domain', from: 2, kind: 'heal', f: (h) => `2d6+${h.wis}`, pay: { 'channel-divinity': 1 } },
  'twilight-sanctuary-hp': { cls: 'cleric', sub: 'twilight-domain', from: 2, kind: 'thp', before: ['twilight-sanctuary'], f: (h) => `1d6+${h.L}` },
  ...Object.fromEntries(['life', 'nature', 'tempest', 'trickery', 'war', 'death', 'forge', 'order', 'twilight']
    .map((d) => [`${d}-divine-strike`, { cls: 'cleric', sub: `${d}-domain`, from: 8, kind: 'dmg', hit: true, f: (/** @type {any} */ h) => `${strike(h.L)}d8` }])),
  // изобретатель
  'flash-of-genius': { cls: 'artificer', from: 7, kind: 'die', f: (h) => `${h.int}`, pay: { 'flash-of-genius': 1 } },
  'defensive-field': { cls: 'artificer', sub: 'armorer', from: 3, kind: 'thp', mode: ['armor-model', 'guardian'], mail: true, before: ['arcane-armor'], f: (h) => `${h.L}`, pay: { 'defensive-field': 1 } },
  'cannon-protector': { cls: 'artificer', sub: 'artillerist', from: 3, kind: 'thp', before: [['eldritch-cannon', { 'cannon-kind': 'cannon-protector' }]], f: (h) => `1d8+${min1(h.int)}` },
  'cannon-flamethrower': { cls: 'artificer', sub: 'artillerist', from: 3, kind: 'dmg', before: [['eldritch-cannon', { 'cannon-kind': 'cannon-flamethrower' }]], f: (h) => `${h.L >= 9 ? 3 : 2}d8` },
  'cannon-detonate': { cls: 'artificer', sub: 'artillerist', from: 9, kind: 'dmg', before: [['eldritch-cannon', { 'cannon-kind': 'cannon-flamethrower' }]], f: () => '3d8' },
  'arcane-jolt-harm': { cls: 'artificer', sub: 'battle-smith', from: 9, kind: 'dmg', hit: true, magic: true, f: (h) => `${h.L >= 15 ? 4 : 2}d6`, pay: { 'arcane-jolt': 1 } },
  // колдун
  'dark-ones-blessing': { cls: 'warlock', sub: 'fiend', from: 1, kind: 'thp', f: (h) => `${min1(h.cha + h.L)}` },
  'dark-ones-own-luck': { cls: 'warlock', sub: 'fiend', from: 6, kind: 'die', f: () => '1d10', pay: { 'dark-ones-own-luck': 1 } },
  'hurl-through-hell': { cls: 'warlock', sub: 'fiend', from: 14, kind: 'dmg', hit: true, apart: true, f: () => '10d10', pay: { 'hurl-through-hell': 1 } },
  'defy-death': { cls: 'warlock', sub: 'undying', from: 6, kind: 'heal', f: (h) => `1d8+${h.con}`, pay: { 'defy-death': 1 } },
  'indestructible-life': { cls: 'warlock', sub: 'undying', from: 14, kind: 'heal', f: (h) => `1d8+${h.L}`, pay: { 'indestructible-life': 1 } },
  'healing-light': { cls: 'warlock', sub: 'celestial', from: 1, kind: 'heal', n: 1, f: (h) => `${h.n}d6`, pay: { 'healing-light': 1 } },
  'celestial-resilience': { cls: 'warlock', sub: 'celestial', from: 10, kind: 'thp', f: (h) => `${h.L + h.cha}` },
  'searing-vengeance': { cls: 'warlock', sub: 'celestial', from: 14, kind: 'dmg', f: (h) => `2d8+${h.cha}`, heal: (h) => `${half(h.max)}`, pay: { 'searing-vengeance': 1 } },
  'tentacle-of-the-deeps': { cls: 'warlock', sub: 'fathomless', from: 1, kind: 'dmg', atk: true, f: (h) => `${h.L >= 10 ? 2 : 1}d8`, pay: { 'tentacle-of-the-deeps': 1 } },
  'guardian-coil': { cls: 'warlock', sub: 'fathomless', from: 6, kind: 'die', before: ['tentacle-of-the-deeps'], f: (h) => `${h.L >= 10 ? 2 : 1}d8` },
  'genies-wrath': { cls: 'warlock', sub: 'genie', from: 1, kind: 'dmg', hit: true, f: (h) => `${h.pb}` },
  'form-of-dread': { cls: 'warlock', sub: 'undead', from: 1, kind: 'thp', f: (h) => `1d10+${h.L}`, pay: { 'form-of-dread': 1 } },
  'necrotic-husk': { cls: 'warlock', sub: 'undead', from: 10, kind: 'dmg', f: (h) => `2d10+${h.L}`, heal: () => '1', pay: { 'necrotic-husk': 1 } },
  // монах
  'deflect-missiles': { less: 'ranged', cls: 'monk', from: 3, kind: 'die', f: (h) => `1d10+${h.dex + h.L}` },
  'slow-fall': { less: 'fall', cls: 'monk', from: 4, kind: 'die', f: (h) => `${5 * h.L}` },
  'quickened-healing': { cls: 'monk', from: 4, kind: 'heal', f: (h) => `1d${martial(h.L)}+${h.pb}`, pay: { ki: 2 } },
  'wholeness-of-body': { cls: 'monk', sub: 'way-of-the-open-hand', from: 6, kind: 'heal', f: (h) => `${3 * h.L}`, pay: { 'wholeness-of-body': 1 } },
  'touch-of-the-long-death': { cls: 'monk', sub: 'way-of-the-long-death', from: 17, kind: 'dmg', n: 10, f: (h) => `${2 * h.n}d10`, pay: { ki: 10 } },
  'deft-strike': { cls: 'monk', sub: 'way-of-the-kensei', from: 6, kind: 'dmg', hit: true, kensei: true, f: (h) => `1d${martial(h.L)}`, pay: { ki: 1 } },
  'searing-sunburst': { cls: 'monk', sub: 'way-of-the-sun-soul', from: 11, kind: 'dmg', n: 3, f: (h) => `${2 + 2 * h.n}d6`, pay: { ki: 3 } },
  'sun-shield': { cls: 'monk', sub: 'way-of-the-sun-soul', from: 17, kind: 'dmg', f: (h) => `${5 + h.wis}` },
  'hand-of-harm': { cls: 'monk', sub: 'way-of-mercy', from: 3, kind: 'dmg', hit: true, fist: true, f: (h) => `1d${martial(h.L)}+${h.wis}`, pay: { ki: 1 } },
  'hand-of-healing': { cls: 'monk', sub: 'way-of-mercy', from: 3, kind: 'heal', f: (h) => `1d${martial(h.L)}+${h.wis}`, pay: { ki: 1 } },
  'hand-of-ultimate-mercy': { cls: 'monk', sub: 'way-of-mercy', from: 17, kind: 'heal', f: (h) => `4d10+${h.wis}`, pay: { ki: 5, 'hand-of-ultimate-mercy': 1 } },
  'arms-of-the-astral-self': { cls: 'monk', sub: 'way-of-the-astral-self', from: 3, kind: 'dmg', f: (h) => `2d${martial(h.L)}`, pay: { ki: 1 } },
  'breath-of-the-dragon': { cls: 'monk', sub: 'way-of-the-ascendant-dragon', from: 3, kind: 'dmg', f: (h) => `${h.L >= 11 ? 3 : 2}d${martial(h.L)}`, pay: { 'breath-of-the-dragon': 1 } },
  'augment-breath': { cls: 'monk', sub: 'way-of-the-ascendant-dragon', from: 17, kind: 'dmg', f: (h) => `4d${martial(h.L)}`, pay: { 'breath-of-the-dragon': 1, ki: 1 } },
  'fist-of-unbroken-air': { cls: 'monk', sub: 'way-of-the-four-elements', from: 3, kind: 'dmg', n: 3, f: (h) => `${h.n + 1}d10`, pay: { ki: 3 } },
  'water-whip': { cls: 'monk', sub: 'way-of-the-four-elements', from: 3, kind: 'dmg', n: 2, f: (h) => `${h.n + 1}d10`, pay: { ki: 2 } },
  // паладин
  'lay-on-hands-heal': { cls: 'paladin', from: 1, kind: 'heal', n: 4, f: (h) => `${h.n}`, pay: { 'lay-on-hands': 4 } },
  'divine-smite': { cls: 'paladin', from: 2, kind: 'dmg', hit: true, slot: 1, f: (h) => `${Math.min(5, 1 + h.slot)}d8`, pay: { slot: 1 } },
  'divine-smite-undead': { cls: 'paladin', from: 2, kind: 'dmg', hit: true, slot: 1, f: (h) => `${Math.min(5, 1 + h.slot) + 1}d8`, pay: { slot: 1 } },
  'conquest-guided-strike': { cls: 'paladin', sub: 'oath-of-conquest', from: 3, kind: 'die', f: () => '10', pay: { 'channel-divinity': 1 } },
  'aura-of-conquest': { cls: 'paladin', sub: 'oath-of-conquest', from: 7, kind: 'dmg', f: (h) => `${half(h.L)}` },
  'scornful-rebuke': { cls: 'paladin', sub: 'oath-of-conquest', from: 15, kind: 'dmg', f: (h) => `${min1(h.cha)}` },
  'turn-the-tide': { cls: 'paladin', sub: 'oath-of-the-crown', from: 3, kind: 'heal', f: (h) => `1d6+${min1(h.cha)}`, pay: { 'channel-divinity': 1 } },
  'protective-spirit': { cls: 'paladin', sub: 'oath-of-redemption', from: 15, kind: 'heal', fight: true, f: (h) => `1d6+${half(h.L)}` },
  'inspiring-smite': { cls: 'paladin', sub: 'oath-of-glory', from: 3, kind: 'thp', f: (h) => `2d8+${h.L}`, pay: { 'channel-divinity': 1 } },
  'glorious-defense': { cls: 'paladin', sub: 'oath-of-glory', from: 15, kind: 'die', f: (h) => `${min1(h.cha)}`, pay: { 'glorious-defense': 1 } },
  'vigilant-rebuke': { cls: 'paladin', sub: 'oath-of-the-watchers', from: 15, kind: 'dmg', f: (h) => `2d8+${h.cha}` },
  // плут
  'sneak-attack': { cls: 'rogue', from: 1, kind: 'dmg', hit: true, f: (h) => `${sneak(h.L)}d6` },
  'wails-from-the-grave': { cls: 'rogue', sub: 'phantom', from: 3, kind: 'dmg', hit: true, apart: true, both: 17, also: ['sneak-attack'], f: (h) => `${Math.ceil(sneak(h.L) / 2)}d6`, pay: { 'wails-from-the-grave': 1 } },
  'psi-bolstered-knack': { cls: 'rogue', sub: 'soulknife', from: 3, kind: 'die', f: (h) => `1d${psi(h.L)}`, pay: { 'soulknife-energy': 1 } },
  'homing-strikes': { cls: 'rogue', sub: 'soulknife', from: 9, kind: 'die', f: (h) => `1d${psi(h.L)}`, pay: { 'soulknife-energy': 1 } },
  'psychic-teleportation': { cls: 'rogue', sub: 'soulknife', from: 9, kind: 'die', f: (h) => `1d${psi(h.L)}`, pay: { 'soulknife-energy': 1 } },
  'psychic-whispers': { cls: 'rogue', sub: 'soulknife', from: 3, kind: 'die', f: (h) => `1d${psi(h.L)}`, pay: { 'soulknife-energy': 0, 'psychic-whispers': 1 } },
  // следопыт
  'colossus-slayer': { cls: 'ranger', sub: 'hunter', from: 3, kind: 'dmg', hit: true, f: () => '1d8' },
  'foe-slayer': { cls: 'ranger', from: 20, kind: 'die', f: (h) => `${h.wis}` },
  'foe-slayer-dmg': { cls: 'ranger', from: 20, kind: 'dmg', hit: true, f: (h) => `${h.wis}` },
  'dreadful-strikes': { cls: 'ranger', sub: 'fey-wanderer', from: 3, kind: 'dmg', hit: true, f: (h) => `1d${h.L >= 11 ? 6 : 4}` },
  'gathered-swarm-bite': { cls: 'ranger', sub: 'swarmkeeper', from: 3, kind: 'dmg', hit: true, f: (h) => `1d${h.L >= 11 ? 8 : 6}` },
  'drakes-breath': { cls: 'ranger', sub: 'drakewarden', from: 11, kind: 'dmg', f: (h) => `${h.L >= 15 ? 10 : 8}d6`, pay: { 'drakes-breath': 1 } },
  // чародей
  'bend-luck': { cls: 'sorcerer', sub: 'wild-magic', from: 6, kind: 'die', f: () => '1d4', pay: { 'sorcery-points': 2 } },
  'favored-by-the-gods': { cls: 'sorcerer', sub: 'divine-soul', from: 1, kind: 'die', f: () => '2d4', pay: { 'favored-by-the-gods': 1 } },
  'unearthly-recovery': { cls: 'sorcerer', sub: 'divine-soul', from: 18, kind: 'heal', f: (h) => `${half(h.max)}`, pay: { 'unearthly-recovery': 1 } },
  'storms-fury': { cls: 'sorcerer', sub: 'storm-sorcery', from: 14, kind: 'dmg', f: (h) => `${h.L}` },
  'warping-implosion': { cls: 'sorcerer', sub: 'aberrant-mind', from: 18, kind: 'dmg', f: () => '3d10', pay: { 'warping-implosion': 1 } },
  'clockwork-cavalcade': { cls: 'sorcerer', sub: 'clockwork-soul', from: 18, kind: 'heal', f: () => '100', pay: { 'clockwork-cavalcade': 1 } },
  'lunar-phenomenon-new': { cls: 'sorcerer', sub: 'lunar-sorcery', from: 18, kind: 'dmg', mode: ['lunar-phase', 'new'], f: () => '3d10', pay: { 'lunar-phenomenon-new': 1 } },
  'lunar-phenomenon-full': { cls: 'sorcerer', sub: 'lunar-sorcery', from: 18, kind: 'heal', mode: ['lunar-phase', 'full'], f: () => '3d8', pay: { 'lunar-phenomenon-full': 1 } },
};
// испытание «Неукротимой ярости» проверяется отдельно (спасбросок, а не кости умения)
delete ACTS['relentless-rage'];

/** Обычное оружие (глава 5): кость и вид урона, у универсального — кость двумя руками. @type {Record<string, [string, string, string?]>} */
const WEAPONS = {
  club: ['1d4', 'blunt'], dagger: ['1d4', 'pierce'], greatclub: ['1d8', 'blunt'], handaxe: ['1d6', 'slash'], javelin: ['1d6', 'pierce'],
  'light-hammer': ['1d4', 'blunt'], mace: ['1d6', 'blunt'], quarterstaff: ['1d6', 'blunt', '1d8'], sickle: ['1d4', 'slash'], spear: ['1d6', 'pierce', '1d8'],
  'light-crossbow': ['1d8', 'pierce'], dart: ['1d4', 'pierce'], shortbow: ['1d6', 'pierce'], sling: ['1d4', 'blunt'],
  battleaxe: ['1d8', 'slash', '1d10'], flail: ['1d8', 'blunt'], glaive: ['1d10', 'slash'], greataxe: ['1d12', 'slash'], greatsword: ['2d6', 'slash'],
  halberd: ['1d10', 'slash'], lance: ['1d12', 'pierce'], longsword: ['1d8', 'slash', '1d10'], maul: ['2d6', 'blunt'], morningstar: ['1d8', 'pierce'],
  pike: ['1d10', 'pierce'], rapier: ['1d8', 'pierce'], scimitar: ['1d6', 'slash'], shortsword: ['1d6', 'pierce'], trident: ['1d6', 'pierce', '1d8'],
  'war-pick': ['1d8', 'pierce'], warhammer: ['1d8', 'blunt', '1d10'], whip: ['1d4', 'slash'],
  blowgun: ['1', 'pierce'], 'hand-crossbow': ['1d6', 'pierce'], 'heavy-crossbow': ['1d10', 'pierce'], longbow: ['1d8', 'pierce'],
};

/**
 * Урон и лечение заклинаний, которых нет в SRD 5.1 (те сверяет с английским текстом tests/rules/srd-spells.test.js):
 * [круг, кости, сколько прибавляет ячейка на круг выше, через сколько кругов]. Заговор: круг 0, кости на 1 уровне,
 * прибавка на 5, 11 и 17 уровне. @type {Record<string, [number, string, string?, number?]>}
 */
const SPELLS = {
  'create-bonfire': [0, '1d8', '1d8'], frostbite: [0, '1d6', '1d6'], infestation: [0, '1d6', '1d6'], 'lightning-lure': [0, '1d8', '1d8'],
  'mind-sliver': [0, '1d6', '1d6'], 'thorn-whip': [0, '1d6', '1d6'], 'sword-burst': [0, '1d6', '1d6'], thunderclap: [0, '1d6', '1d6'],
  'toll-the-dead': [0, '1d8', '1d8'], 'word-of-radiance': [0, '1d6', '1d6'], 'primal-savagery': [0, '1d10', '1d10'],
  'absorb-elements': [1, '1d6', '1d6'], 'arms-of-hadar': [1, '2d6', '1d6'], catapult: [1, '3d8', '1d8'], 'chaos-bolt': [1, '2d8+1d6', '1d6'],
  'chromatic-orb': [1, '3d8', '1d8'], 'dissonant-whispers': [1, '3d6', '1d6'], 'earth-tremor': [1, '1d6', '1d6'], 'ice-knife': [1, '1d10+2d6', '1d6'],
  'ray-of-sickness': [1, '2d8', '1d8'], 'witch-bolt': [1, '1d12', '1d12'], 'frost-fingers': [1, '2d8', '1d8'],
  'aganazzars-scorcher': [2, '3d8', '1d8'], 'cloud-of-daggers': [2, '4d4', '2d4'], 'maximilians-earthen-grasp': [2, '2d6'], 'mind-spike': [2, '3d8', '1d8'],
  'rimes-binding-ice': [2, '3d8', '1d8'], 'snillocs-snowball-swarm': [2, '3d6', '1d6'], 'spray-of-cards': [2, '2d10', '1d10'], 'tashas-mind-whip': [2, '3d6'],
  'wither-and-bloom': [2, '2d6', '1d6'], 'cordon-of-arrows': [2, '1d6'],
  antagonize: [3, '4d4', '1d4'], 'erupting-earth': [3, '3d12', '1d12'], 'melfs-minute-meteors': [3, '2d6'], 'thunder-step': [3, '3d10', '1d10'],
  'tidal-wave': [3, '4d8'], 'conjure-barrage': [3, '3d8'], 'pulse-wave': [3, '6d6', '1d6'],
  'raulothims-psychic-lance': [4, '7d6', '1d6'], 'sickening-radiance': [4, '4d10'], 'storm-sphere': [4, '2d6', '1d6'], 'vitriolic-sphere': [4, '10d4', '2d4'],
  'gravity-sinkhole': [4, '5d10', '1d10'],
  enervation: [5, '4d8', '1d8'], immolation: [5, '8d6'], 'synaptic-static': [5, '8d6'], 'wall-of-light': [5, '4d8', '1d8'], dawn: [5, '4d10'],
  'negative-energy-flood': [5, '5d12'], 'steel-wind-strike': [5, '6d10'], 'destructive-wave': [5, '10d6'], 'conjure-volley': [5, '8d8'], maelstrom: [5, '6d6'],
  'mental-prison': [6, '5d10'], 'draconic-transformation': [7, '6d8'], whirlwind: [7, '10d6'], 'abi-dalzims-horrid-wilting': [8, '12d8'],
  'maddening-darkness': [8, '8d8'], 'sapping-sting': [0, '1d4', '1d4'], 'magnify-gravity': [1, '2d8', '1d8'], 'gravity-fissure': [6, '8d8', '1d8'],
  'dark-star': [8, '8d10'], 'time-ravage': [9, '10d12'], 'psychic-scream': [9, '14d6'], 'blade-of-disaster': [9, '4d12'],
};

export const BOOK_2014 = {
  edition: '2014',
  pb,
  /** Владение спасбросками классов. */
  saves: {
    artificer: ['con', 'int'], barbarian: ['str', 'con'], bard: ['dex', 'cha'], cleric: ['wis', 'cha'], druid: ['int', 'wis'],
    fighter: ['str', 'con'], monk: ['str', 'dex'], paladin: ['wis', 'cha'], ranger: ['str', 'dex'], rogue: ['dex', 'int'],
    sorcerer: ['con', 'cha'], warlock: ['wis', 'cha'], wizard: ['int', 'wis'],
  },
  /** Характеристика заклинаний класса. */
  cast: { artificer: 'int', bard: 'cha', cleric: 'wis', druid: 'wis', paladin: 'cha', ranger: 'wis', sorcerer: 'cha', warlock: 'cha', wizard: 'int' },
  /** Навык → характеристика (глава 7). */
  skills: {
    athletics: 'str', acrobatics: 'dex', sleight: 'dex', stealth: 'dex', arcana: 'int', history: 'int', investigation: 'int', nature: 'int',
    religion: 'int', animals: 'wis', insight: 'wis', medicine: 'wis', perception: 'wis', survival: 'wis',
    deception: 'cha', intimidation: 'cha', performance: 'cha', persuasion: 'cha',
  },
  martial, sneak, insp,
  acts: ACTS,
  weapons: WEAPONS,
  spells: SPELLS,
  /** Крит: [класс, подкласс, раса, уровень, со скольких на к20, сколько костей оружия у секиры 1к12]. */
  crits: /** @type {Array<[string, string|undefined, string, number, number, number]>} */ ([
    ['fighter', undefined, 'dwarf', 1, 20, 2], ['fighter', 'champion', 'dwarf', 3, 19, 2], ['fighter', 'champion', 'dwarf', 14, 19, 2], ['fighter', 'champion', 'dwarf', 15, 18, 2],
    ['barbarian', undefined, 'dwarf', 8, 20, 2], ['barbarian', undefined, 'dwarf', 9, 20, 3], ['barbarian', undefined, 'dwarf', 13, 20, 4], ['barbarian', undefined, 'dwarf', 17, 20, 5],
    ['fighter', undefined, 'half-orc', 1, 20, 3], ['barbarian', undefined, 'half-orc', 17, 20, 6],
  ]),
};
