// Герой с вещью: для проверок рисунков «Вещи по родам» и для страницы захода 4. Вещь сама встаёт туда, где работает: в руку, на тело, в сумку.
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces } from '../../engine/core/places.js';

/** Подкласс и уровень, на котором его выбирают. @type {Record<string, [string, number]>} */
const SUB = { wizard: ['school-of-evocation', 2], bard: ['lore', 3], cleric: ['life-domain', 1], sorcerer: ['draconic-bloodline', 1], warlock: ['fiend', 1], monk: ['way-of-the-open-hand', 3], druid: ['circle-of-the-moon', 2], fighter: ['champion', 3], paladin: ['oath-of-devotion', 3], artificer: ['alchemist', 3] };
/** @type {Map<string, any> | null} */ let all = null;
const itemOf = (/** @type {string} */ id) => (all ||= new Map(rules2014().items.map((/** @type {any} */ it) => [it.id, it]))).get(id);

/** Куда надеть. @param {any} it */
function slot(it) {
  if (it.cat === 'shield') return 'shield';
  if (it.cat === 'armor') return 'armor';
  if (it.cat === 'ring') return 'ring1';
  if (it.when === 'held' || it.weapon || /^(weapon|staff|rod|wand|focus)$/.test(it.cat)) return 'main';
  if (it.cat === 'wondrous' && (it.when === 'worn' || it.wear)) return it.wear || 'worn';
  return undefined;
}

/**
 * @param {string | string[]} ids вещи @param {{cls?: string, n?: number, name?: string, state?: any, count?: number, align?: string, more?: any[], used?: number, prep?: any}} [o]
 *   cls — кто настроен, n — уровень, count — сколько штук, used — сколько зарядов уже потрачено, more — что ещё лежит в сумке @returns {any}
 */
export function itemHero(ids, { cls = 'fighter', n = 11, name = 'Искатель', state = {}, count = 1, align = 'ng', more = [], used = 0, prep = null } = {}) {
  const [sub, at] = SUB[cls];
  const items = [ids].flat().map((id, i) => { const it = itemOf(id), eq = it && slot(it), charges = it?.charges || it?.magic?.charges; return { uid: `t${i + 1}`, id, ...(count > 1 ? { n: count } : {}), ...(eq ? { eq, rdy: true } : {}), ...(it?.magic?.attune ? { att: true } : {}), ...(charges && used ? { ch: used } : {}) }; });
  return {
    fmt: 1, edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, id: `f-item-${[ids].flat()[0]}`, who: { name, align },
    build: { gen: 'array', base: { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14 }, race: 'human', bg: 'acolyte', picks: {}, lv: Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', ...(i === at - 1 ? { sub } : {}) })) },
    state: { hp: { cur: 52, temp: 0 }, ...(prep ? { prep } : {}), ...state },
    bag: { items: [...items, { uid: 'z1', id: 'dagger', rdy: true, n: 3 }, { uid: 'z2', id: 'torch', n: 4 }, ...more] },
  };
}

/** Чем показать каждый род: [вещь, дело, кто настроен]. Вещи нарочно непохожие: рисунок обязан подойти каждой. @type {Record<string, [string, string, string?][]>} */
export const KIN_SHOW = {
  'механизм щёлкнул и пошёл': [['light-repeating-crossbow', 'light-repeating-crossbow-v2'], ['paralysis-pistol', 'paralysis-pistol-v2'], ['apparatus-of-kwalish', 'apparatus-of-kwalish-b1'], ['infiltrators-key-awakened', 'infiltrators-key-awakened-k1']],
  'бросили или рассыпали': [['alchemists-fire', 'alchemists-fire-use'], ['oil-flask', 'oil-flask-use'], ['caltrops', 'caltrops-v1'], ['ball-bearings', 'ball-bearings-v1'], ['bomb', 'bomb-use'], ['holy-water', 'holy-water-use'], ['acid-vial', 'acid-vial-use'], ['azuredge', 'azuredge-p1'], ['card-sharps-deck', 'card-sharps-deck-k1'], ['boomerang-shield', 'boomerang-shield-l1']],
  'клинок отозвался': [['dawnbringer', 'dawnbringer-v1'], ['dekella-bident-of-thassa', 'dekella-bident-of-thassa-k1'], ['duskcrusher', 'duskcrusher-k1'], ['arrow', 'arrow-use']],
  'порошок или склянка': [['basic-poison', 'basic-poison-use'], ['oil-flask', 'oil-flask-v1'], ['insect-repellent-block-of-incense', 'insect-repellent-block-of-incense-v1'], ['cauldron-of-plenty', 'cauldron-of-plenty-l1']],
  'выпили, съели, намазали': [['potion-of-healing', 'potion-of-healing-use'], ['antitoxin', 'antitoxin-use'], ['ryath-root', 'ryath-root-v1'], ['wildroot', 'wildroot-v1']],
  'предмет сработал в руке': [['healers-kit', 'healers-kit-use'], ['crowbar', 'crowbar-v1'], ['magnifying-glass', 'magnifying-glass-v1'], ['plus-1-all-purpose-tool', 'plus-1-all-purpose-tool-k1', 'artificer']],
  'ткань и кожа взмахнули': [['cloak-of-billowing', 'cloak-of-billowing-b1'], ['gauntlets-of-flaming-fury', 'gauntlets-of-flaming-fury-b1'], ['cap-of-water-breathing', 'cap-of-water-breathing-l1'], ['hat-of-vermin', 'hat-of-vermin-p1']],
  'случайность: карта, зуб, находка': [['deck-of-wonder', 'deck-of-wonder-b1'], ['mystery-key', 'mystery-key-l1'], ['hook-of-fishers-delight', 'hook-of-fishers-delight-l1']],
  'наложила беду на врага': [['iron-bands-of-bilarro', 'iron-bands-of-bilarro-b1'], ['malice', 'malice-use'], ['paralysis-pistol', 'paralysis-pistol-v1'], ['robot-controller', 'robot-controller-v1'], ['truth-serum', 'truth-serum-use']],
  'включилась и держит защиту': [['animated-shield', 'animated-shield-b1'], ['armor-of-invulnerability', 'armor-of-invulnerability-m1'], ['candle-of-invocation', 'candle-of-invocation-a1', 'cleric'], ['glowrune-pigment', 'glowrune-pigment-l5']],
  'вещь защитила': [['acid-absorbing-tattoo', 'acid-absorbing-tattoo-m1'], ['orb-of-shielding-risian-shale', 'orb-of-shielding-risian-shale-l1'], ['dreamlily', 'dreamlily-hold'], ['cloak-of-displacement', 'cloak-of-displacement-l1'], ['blood-fury-tattoo', 'blood-fury-tattoo-p2']],
  'камень или украшение зажглось': [['amber-runestone', 'amber-runestone-b1'], ['cleansing-stone', 'cleansing-stone-b1'], ['amulet-of-the-planes', 'amulet-of-the-planes-b1'], ['blod-stone', 'blod-stone-b1']],
  'вернула запас': [['plus-1-bloodwell-vial', 'plus-1-bloodwell-vial-k1', 'sorcerer'], ['plus-1-dragonhide-belt', 'plus-1-dragonhide-belt-m1', 'monk'], ['plus-1-rhythm-makers-drum', 'plus-1-rhythm-makers-drum-k1', 'bard']],
  'лечит или снимает беду': [['heartstone', 'heartstone-k1'], ['keoghtoms-ointment', 'keoghtoms-ointment-use'], ['delvers-claws', 'delvers-claws-k1'], ['deck-of-wonder', 'deck-of-wonder-k2']],
  'книга или карта раскрылась': [['book-of-exalted-deeds', 'book-of-exalted-deeds-k1'], ['book-of-vile-darkness', 'book-of-vile-darkness-a1'], ['cartographers-map-case', 'cartographers-map-case-b1'], ['alchemical-compendium', 'alchemical-compendium-p2', 'wizard']],
  'полёт': [['broom-of-flying', 'broom-of-flying-l1'], ['wings-of-flying', 'wings-of-flying-b1'], ['nimbus-coronet', 'nimbus-coronet-k1'], ['bobbing-lily-pad', 'bobbing-lily-pad-l1']],
  'вмешалась в бросок': [['ring-of-evasion', 'ring-of-evasion-p1'], ['staff-of-charming', 'staff-of-charming-r1', 'wizard'], ['scarab-of-protection', 'scarab-of-protection-p1'], ['lorehold-primer', 'lorehold-primer-p1', 'wizard']],
  'перенос в другое место': [['amulet-of-the-black-skull', 'amulet-of-the-black-skull-p1'], ['deck-of-dimensions', 'deck-of-dimensions-p1'], ['nimbus-coronet', 'nimbus-coronet-m1'], ['rogues-mantle', 'rogues-mantle-a1']],
  'фигурка или кость ожила': [['quaals-feather-token-tree', 'quaals-feather-token-tree-use'], ['skull-of-selfish-knowledge', 'skull-of-selfish-knowledge-b1'], ['wyrmreaver-gauntlets', 'wyrmreaver-gauntlets-k2']],
  'доспех отозвался': [['battering-shield', 'battering-shield-p1'], ['red-dragon-scale-mail', 'red-dragon-scale-mail-k1'], ['arrow-catching-shield', 'arrow-catching-shield-m1']],
  'усилила заклинание': [['mind-crystal-empowered', 'mind-crystal-empowered-l1', 'sorcerer'], ['orb-of-skoraeus', 'orb-of-skoraeus-p1', 'wizard'], ['rod-of-hellish-flames', 'rod-of-hellish-flames-r1', 'wizard']],
  'призвали помощника': [['bag-of-tricks-gray', 'bag-of-tricks-gray-b1'], ['azorius-keyrune', 'azorius-keyrune-b1'], ['figurine-of-wondrous-power-bronze-griffon', 'figurine-of-wondrous-power-bronze-griffon-b1']],
  'инструмент зазвучал волной': [['chime-of-opening', 'chime-of-opening-l1'], ['horn-of-silent-alarm', 'horn-of-silent-alarm-p1'], ['bell-branch', 'bell-branch-p1', 'druid']],
  'особое зрение': [['gem-of-seeing', 'gem-of-seeing-p1'], ['red-dragon-mask', 'red-dragon-mask-sight'], ['powered-armor', 'powered-armor-k6']],
  'посох или жезл ударил светом': [['staff-of-flowers', 'staff-of-flowers-p1'], ['staff-of-the-magi', 'staff-of-the-magi-r1', 'wizard'], ['immovable-rod', 'immovable-rod-b1'], ['spindle-of-fate', 'spindle-of-fate-p1']],
  'невидимость': [['cloak-of-invisibility', 'cloak-of-invisibility-l1'], ['blade-of-broken-mirrors-exalted', 'blade-of-broken-mirrors-exalted-k2'], ['starshot-crossbow', 'starshot-rogue']],
  'особый удар оружием': [['fate-cutter-shears', 'fate-cutter-shears-k1'], ['lash-of-shadows-awakened', 'lash-of-shadows-awakened-k3'], ['ruinous-flail', 'ruinous-flail-k1']],
  'прочитали свиток, он рассыпался': [['scroll-of-protection-from-undead', 'scroll-of-protection-from-undead-use'], ['scroll-of-protection-from-fey', 'scroll-of-protection-from-fey-use'], ['scroll-of-the-comet', 'scroll-of-the-comet-use']],
};

/** Поставить дело вещи первой плиткой своего поля на «Бое», как это сделал бы игрок. @param {any} h @param {string} act дело вещи или `spell:имя` @returns {any} */
export function onFight(h, act) {
  const rules = makeRules(rules2014()), pl = /** @type {any} */ (fightPlaces(h, derive(h, rules), rules)), key = act.includes(':') ? act : `act:${act}`;
  for (const [k, f] of [['action', 'action'], ['bonus', 'bonus'], ['reaction', 'reaction'], ['cls', 'class']]) {
    const x = pl[k].all.find((/** @type {any} */ y) => y.key === key || (y.also || []).includes(key)); if (!x) continue;
    const list = [x.key, ...(pl[k].auto || pl[k].tiles || pl[k].list || pl[k].all).map((/** @type {any} */ y) => y.key).filter((/** @type {string} */ y) => y !== x.key)].slice(0, 6);
    for (const field of [f, k]) { const r = apply(h, { t: 'fight.pick', field, list }, rules, {}); if (!r.no) return r.hero; }
  }
  throw new Error(`${act}: на «Бое» такой плитки нет`);
}
