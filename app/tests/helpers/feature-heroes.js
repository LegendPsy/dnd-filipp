// Герои для окон своих умений: паладин (наложение рук), жрица (божественный канал), колдунья (сосуд гения), следопыт (метка).
import { PALADIN } from '../../stand/sheet/companions.js';

/** @param {string} cls @param {number} n @param {string} sub @param {number} at на каком уровне подкласс @returns {any[]} */
const lv = (cls, n, sub, at) => Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', ...(i === at ? { sub } : {}), picks: {} }));
const base = { fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } } };
/** @param {string} id @param {string} name @param {number[]} s @param {any[]} levels @param {any} state @param {any[]} items @returns {any} */
const hero = (id, name, s, levels, state, items) => ({
  ...base, id, who: { name },
  build: { gen: 'array', base: { str: s[0], dex: s[1], con: s[2], int: s[3], wis: s[4], cha: s[5] }, race: 'human', bg: 'acolyte', picks: {}, lv: levels },
  state, bag: { items },
});

/** Паладин: ранен, отравлен дважды, испуган. @returns {any} */
export function handsHero() {
  const h = structuredClone(/** @type {any} */ (PALADIN));
  h.id = 'f-hands';
  h.state = { ...h.state, sum: [], hp: { cur: 27, temp: 0 }, cond: [{ id: 'poisoned', by: 'укус паука' }, { id: 'poisoned', by: 'дротик' }, { id: 'frightened' }] };
  return h;
}
export const channelHero = () => hero('f-channel', 'Жрица', [14, 10, 13, 8, 15, 12], lv('cleric', 6, 'life-domain', 0),
  { hp: { cur: 31, temp: 0 }, slots: { used: { 1: 2, 2: 1 } }, prep: { cleric: ['cure-wounds', 'healing-word', 'bless', 'guiding-bolt', 'shield-of-faith', 'aid'] } },
  [{ uid: 'c1', id: 'mace', eq: 'main', rdy: true }, { uid: 'c2', id: 'shield', eq: 'shield' }]);
export const vesselHero = (n = 10) => hero('f-vessel', 'Колдунья', [8, 14, 13, 10, 12, 15], lv('warlock', n, 'genie', 0).map((x, i) => (i ? x : { ...x, picks: { 'genie-kind': 'genie-efreeti' } })),
  { hp: { cur: 40, temp: 0 } }, [{ uid: 'g1', id: 'dagger', eq: 'main', rdy: true }]);
export const markHero = () => hero('f-mark', 'Следопыт', [12, 15, 13, 10, 14, 8], lv('ranger', 7, 'monster-slayer', 2).map((x, i) => (i === 1 ? { ...x, picks: { 'ranger-spells': ['hunters-mark', 'cure-wounds'] } } : x)),
  { hp: { cur: 52, temp: 0 } }, [{ uid: 'r1', id: 'longbow', eq: 'both', rdy: true }, { uid: 'r2', id: 'shortsword', rdy: true }, { uid: 'r3', id: 'arrows', n: 40 }]);
/** Пси-воин: 10 уровень (к8) или 18 (к12). @returns {any} */
export const psiHero = (n = 10) => hero('f-psi', 'Пси-воин', [15, 12, 13, 14, 10, 8], lv('fighter', n, 'psi-warrior', 2), { hp: { cur: 61, temp: 0 }, res: { 'psionic-energy': 3 } },
  [{ uid: 'p1', id: 'longsword', eq: 'main', rdy: true }, { uid: 'p2', id: 'shield', eq: 'shield' }]);
export const soulHero = (n = 9) => hero('f-soul', 'Клинок души', [8, 15, 13, 12, 14, 10], lv('rogue', n, 'soulknife', 2), { hp: { cur: 50, temp: 0 }, res: { 'soulknife-energy': 2 } }, []);
const LEARN = /** @type {Record<number, string>} */ ({ 3: 'water-whip', 6: 'clench-of-the-north-wind', 11: 'flames-of-the-phoenix', 17: 'wave-of-rolling-earth' });
/** Монахиня стихий: на 11 уровне приёмов три, на 20 четыре. @returns {any} */
export const elementHero = (n = 11) => hero('f-elem', 'Монахиня', [12, 15, 13, 8, 14, 10],
  lv('monk', n, 'way-of-the-four-elements', 2).map((x, i) => (LEARN[i + 1] ? { ...x, picks: { 'elemental-disciplines': [LEARN[i + 1]] } } : x)),
  { hp: { cur: 58, temp: 0 }, res: { ki: 2 } }, [{ uid: 'e1', id: 'quarterstaff', eq: 'main', rdy: true }]);
/** Фантом: 13 уровень, три безделушки, две с именами. @returns {any} */
export const phantomHero = (n = 13) => hero('f-phantom', 'Фантом', [8, 15, 13, 12, 14, 10], lv('rogue', n, 'phantom', 2),
  { hp: { cur: 71, temp: 0 }, res: { 'soul-trinkets': -3 }, souls: ['Капитан стражи', 'Старый волк', ''] },
  [{ uid: 't1', id: 'rapier', eq: 'main', rdy: true }, { uid: 't2', id: 'shortbow', rdy: true }, { uid: 't3', id: 'arrows', n: 20 }]);
/** Монах астрального тела: 11 уровень (без пробуждения) или 20. @returns {any} */
export const astralHero = (n = 11) => hero('f-astral', 'Монах', [12, 14, 13, 8, 15, 10], lv('monk', n, 'way-of-the-astral-self', 2),
  { hp: { cur: 58, temp: 0 }, res: { ki: 3 } }, [{ uid: 'e1', id: 'quarterstaff', eq: 'main', rdy: true }]);
const foeAt = (/** @type {string} */ e, /** @type {string} */ l) => ({ 'favored-enemy-type': [`favored-enemy-${e}`], 'favored-enemy-lang': [l] });
const landAt = (/** @type {string} */ t) => ({ 'favored-terrain': [`favored-terrain-${t}`] });
/** @type {Record<number, any>} */
const FOE_PICKS = {
  1: { 'ranger-favored-enemy-pick': ['favored-enemy'], 'ranger-explorer-pick': ['natural-explorer'], ...foeAt('undead', 'abyssal'), ...landAt('forest'), 'ranger-skills': ['survival', 'nature', 'perception'] },
  6: { ...foeAt('dragon', 'draconic'), ...landAt('swamp') }, 10: landAt('underdark'), 14: foeAt('fiend', 'infernal'),
};
/** Следопыт с избранными врагами и землями. @returns {any} */
export const foeHero = (n = 7) => hero('f-foes', 'Следопыт', [12, 15, 13, 10, 14, 8], lv('ranger', n, 'hunter', 2).map((x, i) => ({ ...x, picks: FOE_PICKS[i + 1] || {} })),
  { hp: { cur: 50, temp: 0 } }, [{ uid: 'r1', id: 'longbow', eq: 'both', rdy: true }, { uid: 'r2', id: 'shortsword', rdy: true }, { uid: 'r3', id: 'arrows', n: 40 }]);
const HOLD_SKILLS = ['athletics', 'perception'];
const asi = (/** @type {any[]} */ levels, /** @type {Record<number, any>} */ up, /** @type {any} */ first = {}) => levels.map((x, i) => ({ ...x, picks: { ...(i ? {} : first), ...(up[i + 1] ? { asi: { ab: up[i + 1] } } : {}) } }));
/** Берсерк: 5 уровень или 20. @returns {any} */
export const rageHero = (n = 5) => hero('f-rage', 'Варвар', [15, 14, 13, 8, 12, 10], asi(lv('barbarian', n, 'berserker', 2), { 4: { str: 2 } }, { 'barbarian-skills': HOLD_SKILLS }),
  { hp: { cur: 38, temp: 0 } }, [{ uid: 'a1', id: 'greataxe', eq: 'both', rdy: true }, { uid: 'a2', id: 'handaxe', rdy: true, n: 2 }]);
/** Рыцарь эха: 7 уровень (аватар) или 20 (два эха, мученик, потенциал). @returns {any} */
export const echoHero = (n = 7) => hero('f-echo', 'Рыцарь эха', [15, 13, 14, 8, 12, 10], asi(lv('fighter', n, 'echo-knight', 2), { 4: { str: 2 } }, { 'fighter-skills': HOLD_SKILLS, 'fighter-style': ['defense'] }),
  { hp: { cur: 50, temp: 0 } }, [{ uid: 'e1', id: 'longsword', eq: 'main', rdy: true }, { uid: 'e2', id: 'shield', eq: 'shield' }, { uid: 'e4', id: 'handaxe', rdy: true, n: 2 }]);
/** Волшебник ограждения: 7 уровень (защита создана и ранена) или 20 (ещё не создана). @returns {any} */
export const wardHero = (n = 7) => hero('f-ward', 'Волшебник', [8, 14, 13, 15, 12, 10], asi(lv('wizard', n, 'school-of-abjuration', 1), { 4: { int: 2 } }, { 'wizard-cantrips': ['fire-bolt', 'light', 'mage-hand'] }),
  { hp: { cur: 30, temp: 0 }, prep: { wizard: ['shield', 'mage-armor', 'magic-missile', 'counterspell'] }, book: { wizard: ['shield', 'mage-armor', 'magic-missile', 'counterspell'] }, ...(n < 20 ? { res: { 'arcane-ward': 1, 'ward-hp': 6 } } : {}) }, [{ uid: 'w1', id: 'quarterstaff', eq: 'main', rdy: true }]);
/** Наездник на дрейке: 7 уровень или 20; дрейка призывают шагом DRAKE_CALL. @returns {any} */
export const drakeHero = (n = 7) => hero('f-drake', 'Следопыт', [10, 15, 13, 8, 14, 12], asi(lv('ranger', n, 'drakewarden', 2), { 4: { dex: 2 } }, { 'ranger-favored-enemy-pick': ['favored-enemy'], 'ranger-explorer-pick': ['natural-explorer'], 'ranger-skills': ['survival', 'nature', 'perception'] }),
  { hp: { cur: 50, temp: 0 } }, [{ uid: 'r1', id: 'longbow', eq: 'both', rdy: true }, { uid: 'r2', id: 'shortsword', rdy: true }, { uid: 'r3', id: 'arrows', n: 40 }]);
/** Призвать дрейка: k — вид по уровню (3, 7, 15), t — сущность. */
export const drakeCall = (k = 7, t = 'fire') => ({ t: 'use', act: 'drake-companion', opts: { pick: { [`drake-essence-${k}`]: `drake${k}-${t}` } } });
/** Варвар дикой магии 14 уровня уже в Ярости: две строки таблицы на выбор. @returns {any} */
export const surgeBarbarian = () => hero('f-wild', 'Варвар', [15, 14, 13, 8, 12, 10], lv('barbarian', 14, 'wild-magic-barbarian', 2), { hp: { cur: 90, temp: 0 }, act: [{ id: 'rage', src: 'act', left: '1 min' }], res: { rage: 1 } },
  [{ uid: 'b1', id: 'greataxe', eq: 'both', rdy: true }]);
/** Алхимик 6 уровня. @returns {any} */
export const elixirHero = () => hero('f-elixir', 'Алхимик', [8, 14, 13, 15, 12, 10], lv('artificer', 6, 'alchemist', 2), { hp: { cur: 20, temp: 0 } },
  [{ uid: 'a1', id: 'alchemists-supplies' }, { uid: 'a2', id: 'dagger', eq: 'main', rdy: true }]);
/** Прорицатель: числа знамения уже брошены (nums = null: ещё нет). @returns {any} */
export const omenHero = (n = 6, nums = /** @type {number[] | null} */ ([17, 4])) => hero('f-omen', 'Прорицатель', [8, 14, 13, 15, 12, 10], lv('wizard', n, 'school-of-divination', 1),
  { hp: { cur: 30, temp: 0 }, prep: { wizard: ['shield', 'magic-missile'] }, book: { wizard: ['shield', 'magic-missile', 'mage-armor', 'detect-magic', 'web', 'fireball'] }, ...(nums ? { dice: { portent: nums } } : {}) },
  [{ uid: 'o1', id: 'quarterstaff', eq: 'main', rdy: true }]);
/** Чародейка: драконий род или луна; res потрачено единиц, phase фаза на сегодня. @returns {any} */
export const sorcHero = (n = 10, sub = 'draconic-bloodline', used = 5, phase = '') => hero('f-sorc', 'Чародейка', [8, 14, 13, 10, 12, 15],
  lv('sorcerer', n, sub, 0).map((x, i) => (i === 2 ? { ...x, picks: { metamagic: ['quickened', 'twinned'] } } : x)),
  { hp: { cur: 30, temp: 0 }, res: { 'sorcery-points': used }, ...(phase ? { modes: { 'lunar-phase': phase } } : {}) }, [{ uid: 's1', id: 'dagger', eq: 'main', rdy: true }]);
/** Колдунья с договором клинка и двумя воззваниями. @returns {any} */
export const lockHero = (n = 5) => hero('f-lock', 'Колдунья', [8, 14, 13, 10, 12, 15],
  lv('warlock', n, 'fiend', 0).map((x, i) => (!i ? { ...x, picks: { 'warlock-cantrips': ['eldritch-blast', 'light'] } } : i === 1 ? { ...x, picks: { invocations: ['agonizing-blast', 'mask-of-many-faces'] } } : i === 2 ? { ...x, picks: { 'pact-boon': ['pact-of-the-blade'] } } : x)),
  { hp: { cur: 30, temp: 0 } }, [{ uid: 'l1', id: 'dagger', eq: 'main', rdy: true }]);
/**
 * Изобретатель: вливания берутся с начала списка (четыре на 2 уровне, по два на 6, 10, 14, 18), в предмете лежит «Лечение ран».
 * @param {number} n @param {string} sub @param {any[]} items @param {any} [state] @param {string[]} [inf] @returns {any}
 */
export const makerHero = (n, sub, items, state = {}, inf = ['enhanced-weapon', 'enhanced-defense', 'replicate-bag-of-holding', 'mind-sharpener', 'repulsion-shield', 'spell-refueling-ring', 'replicate-cloak-of-elvenkind', 'homunculus-servant', 'helm-of-awareness', 'boots-of-the-winding-path', 'returning-weapon', 'arcane-propulsion-armor']) => {
  let at = 0;
  const levels = lv('artificer', n, sub, 2).map((x, i) => {
    const more = i === 1 ? 4 : [5, 9, 13, 17].includes(i) ? 2 : 0, got = inf.slice(at, at + more);
    at += more;
    return { ...x, picks: { ...(got.length ? { 'artificer-infusions': got } : {}), ...(i === 10 ? { 'spell-storing-spell': ['cure-wounds'] } : {}), ...(i === 3 ? { asi: { ab: { int: 2 } } } : i === 7 ? { asi: { ab: { int: 1, con: 1 } } } : {}) } };
  });
  return hero(`f-maker-${sub}`, 'Изобретатель', [10, 14, 13, 15, 12, 8], levels, { hp: { cur: 30, temp: 0 }, ...state }, items);
};
const KIT = [{ uid: 'i0', id: 'longsword', eq: 'main', rdy: true }, { uid: 'i1', id: 'shield', eq: 'shield' }, { uid: 'i2', id: 'half-plate', eq: 'armor' }, { uid: 'i3', id: 'dagger', rdy: true }, { uid: 'i4', id: 'smiths-tools' }];
/** Мастер с вещами: 6 уровень или 20. @returns {any} */
export const forgeHero = (n = 6, state = {}) => makerHero(n, 'battle-smith', KIT, state);
/** Бронник: доспех на нём; мистический ли он, говорит state.act. @returns {any} */
export const armorHero = (n = 6, on = true, model = 'guardian') => makerHero(n, 'armorer', [{ uid: 'i2', id: 'plate-armor', eq: 'armor' }, { uid: 'i4', id: 'smiths-tools' }, { uid: 'i3', id: 'dagger', rdy: true }],
  { modes: { 'armor-model': model }, modesOpen: ['armor-model'], ...(on ? { act: [{ id: 'arcane-armor', src: 'act', left: 'disp', opts: { uid: 'i2' } }] } : {}) },
  ['enhanced-defense', 'enhanced-weapon', 'mind-sharpener', 'replicate-bag-of-holding', 'boots-of-the-winding-path', 'repulsion-shield', 'helm-of-awareness', 'replicate-winged-boots', 'homunculus-servant', 'returning-weapon', 'spell-refueling-ring', 'arcane-propulsion-armor']);
/** Артиллерист. @returns {any} */
export const gunHero = (n = 6) => makerHero(n, 'artillerist', [{ uid: 'i0', id: 'quarterstaff', eq: 'main', rdy: true }, { uid: 'i4', id: 'woodcarvers-tools' }]);
/** Алхимик с полкой. @returns {any} */
export const shelfHero = (n = 6, rows = ['elixir-healing', 'elixir-healing', 'elixir-flight']) => makerHero(n, 'alchemist', [{ uid: 'i0', id: 'dagger', eq: 'main', rdy: true }, { uid: 'i4', id: 'alchemists-supplies' }],
  rows.length ? { act: [{ id: 'experimental-elixir', src: 'act', left: 'special', opts: { rows } }], res: { 'experimental-elixir': 2 } } : {});
/** Взятые варианты по уровням: [[уровень, имена]]. @param {any[]} levels @param {string} id @param {Array<[number, string[]]>} list */
const taken = (levels, id, list) => levels.map((x, i) => { const g = list.find(([n]) => n === i + 1); return g ? { ...x, picks: { ...x.picks, [id]: g[1] } } : x; });
/** Друид Круга Луны: 6 уровень или 20. @returns {any} */
export const moonDruid = (n = 6) => hero('f-shape', 'Друид', [10, 14, 13, 12, 15, 8], lv('druid', n, 'circle-of-the-moon', 1), { hp: { cur: 45, temp: 0 } },
  [{ uid: 'd1', id: 'quarterstaff', eq: 'main', rdy: true }]);
/** Друидка Круга Звёзд; omen — знамение на сегодня. @returns {any} */
export const starDruid = (n = 6, omen = 'weal') => hero('f-stars', 'Друидка', [10, 14, 13, 12, 15, 8], lv('druid', n, 'circle-of-stars', 1),
  { hp: { cur: 45, temp: 0 }, ...(omen ? { modes: { 'cosmic-omen': omen } } : {}) }, [{ uid: 'd1', id: 'quarterstaff', eq: 'main', rdy: true }]);
/** Мастер боевых искусств: пять приёмов на 7 уровне, девять на 20. @returns {any} */
export const maneuverHero = (n = 7) => hero('f-man', 'Воин', [15, 14, 13, 10, 12, 8],
  taken(lv('fighter', n, 'battle-master', 2), 'maneuvers', [[3, ['precision-attack', 'trip-attack', 'riposte']], [7, ['rally', 'parry']], [10, ['menacing-attack', 'evasive-footwork']], [15, ['disarming-attack', 'commanders-strike']]]),
  { hp: { cur: 50, temp: 0 } }, [{ uid: 'm1', id: 'longsword', eq: 'main', rdy: true }, { uid: 'm2', id: 'shield', eq: 'shield' }]);
/** Мистическая лучница: три выстрела на 7 уровне. @returns {any} */
export const archerHero = (n = 7) => hero('f-shot', 'Лучница', [10, 15, 13, 14, 12, 8],
  taken(lv('fighter', n, 'arcane-archer', 2), 'arcane-shots', [[3, ['grasping-arrow', 'seeking-arrow']], [7, ['bursting-arrow']], [10, ['banishing-arrow']], [15, ['shadow-arrow']], [18, ['beguiling-arrow']]]),
  { hp: { cur: 50, temp: 0 } }, [{ uid: 'q1', id: 'longbow', eq: 'both', rdy: true }, { uid: 'q2', id: 'arrows', n: 40 }, { uid: 'q3', id: 'shortsword', rdy: true }]);
/** Сумрачный охотник с луком: «Охотничья ярость» с 11 уровня. @returns {any} */
export const stalkerHero = (n = 11) => hero('f-stalk', 'Следопыт', [10, 15, 13, 8, 14, 12], lv('ranger', n, 'gloom-stalker', 2), { hp: { cur: 60, temp: 0 } },
  [{ uid: 'g1', id: 'longbow', eq: 'both', rdy: true }, { uid: 'g2', id: 'arrows', n: 40 }]);
/** Рыцарь рун: три руны на 7 уровне, пять на 20. @returns {any} */
export const runeHero = (n = 7) => hero('f-rune', 'Воин', [15, 12, 14, 10, 13, 8],
  taken(lv('fighter', n, 'rune-knight', 2), 'runes', [[3, ['fire-rune', 'stone-rune']], [7, ['hill-rune']], [10, ['cloud-rune']], [15, ['storm-rune']]]),
  { hp: { cur: 50, temp: 0 } }, [{ uid: 'k1', id: 'longsword', eq: 'main', rdy: true }, { uid: 'k2', id: 'shield', eq: 'shield' }, { uid: 'k3', id: 'handaxe', rdy: true, n: 2 }, { uid: 'k4', id: 'signet-ring' }, { uid: 'k5', id: 'torch' }]);
/** Варвар дикой магии до Ярости: 6 уровень или 14 и выше (две строки таблицы). @returns {any} */
export const wildHero = (n = 6) => hero('f-wild', 'Варвар', [15, 14, 13, 8, 12, 10], lv('barbarian', n, 'wild-magic-barbarian', 2), { hp: { cur: 50, temp: 0 } },
  [{ uid: 'b1', id: 'greataxe', eq: 'both', rdy: true }, { uid: 'b2', id: 'handaxe', rdy: true, n: 2 }]);
/** Бард Коллегии шёпотов. @returns {any} */
export const shadeHero = (n = 6) => hero('f-shade', 'Бард', [8, 14, 13, 12, 10, 15], lv('bard', n, 'whispers', 2), { hp: { cur: 40, temp: 0 } },
  [{ uid: 'h1', id: 'rapier', eq: 'main', rdy: true }]);
/** Повелитель зверей 5 уровня: обычный спутник PHB или первичный из «Котла Таши». @returns {any} */
export const beastHero = (primal = false) => hero('f-beast', 'Следопыт', [10, 15, 13, 8, 14, 12], asi(lv('ranger', 5, 'beast-master', 2), { 4: { dex: 2 } },
  { 'ranger-favored-enemy-pick': ['favored-enemy'], 'ranger-explorer-pick': ['natural-explorer'], 'ranger-skills': ['survival', 'nature', 'perception'] })
  .map((x, i) => (i === 2 ? { ...x, picks: { 'beast-master-companion-pick': [primal ? 'primal-companion' : 'rangers-companion'] } } : x)),
  { hp: { cur: 40, temp: 0 } }, [{ uid: 'r1', id: 'longbow', eq: 'both', rdy: true }, { uid: 'r3', id: 'arrows', n: 40 }]);
/** Бард любой коллегии: на нём сцены, материалы и броски части 3.5. @param {number} n @param {string} sub */
export const bardHero = (n, sub) => hero(`f-bard-${sub}`, 'Бард', [8, 14, 13, 12, 10, 15], lv('bard', n, sub, 2), { hp: { cur: 40, temp: 0 } },
  [{ uid: 'h1', id: 'rapier', eq: 'main', rdy: true }]);
