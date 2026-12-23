// Заклинания чародея как данные (тред D2): rules/2014/spells/. Цифры ниже переписаны руками из книги и сверены с dnd.su,
// а не вычислены из самих данных. Для заговоров переменная tier — ступень по уровню героя (1, 2, 3, 4).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { toDice, showDice, evaluate } from '../../engine/format/formula.js';
import { BOOKS } from '../../engine/format/dict.js';
import { rules2014 } from '../../rules/2014/index.js';
import { spells as allSpells } from '../../rules/2014/spells/index.js';

/** Здесь — заклинания чародея, рас и черт; волшебничьи (F3) проверяет wizard-spells.test.js, жреца — cleric-spells.test.js, колдуна — warlock-spells.test.js, паладина — paladin-spells.test.js, следопыта — ranger-spells.test.js. */
const spells = allSpells.filter((s) => !WIZARD_IDS.includes(s.id) && !CLERIC_IDS.includes(s.id) && !WARLOCK_IDS.includes(s.id) && !PALADIN_IDS.includes(s.id) && !RANGER_IDS.includes(s.id) && !BARD_IDS.includes(s.id) && !ARTIFICER_IDS.includes(s.id) && !ITEM_SPELL_IDS.includes(s.id));
import { RACE_SPELLS, FEAT_SPELLS, COLLEGE_SPELLS, WIZARD_IDS, CLERIC_IDS, WARLOCK_IDS, PALADIN_IDS, RANGER_IDS, BARD_IDS, ARTIFICER_IDS, ITEM_SPELL_IDS } from './helpers.js';
import { wholeSpell } from '../helpers/spell-book.js';

const rules = makeRules(rules2014());
const byId = (/** @type {string} */ id) => wholeSpell(rules.spells.get(id));

/** Сколько заклинаний внесено на каждом круге: список чародея dnd.su + нужные происхождениям. */
const COUNTS = { 0: 36, 1: 59, 2: 58, 3: 42, 4: 29, 5: 30, 6: 20, 7: 13, 8: 7, 9: 8 };
/** Не из списка чародея, но нужны его происхождениям (Божественная душа берёт список жреца, Аберрантный разум — «псионические»). */
const FOR_ORIGINS = ['sacred-flame', 'cure-wounds', 'inflict-wounds', 'bless', 'bane', 'protection-from-evil-and-good', 'arms-of-hadar',
  'dissonant-whispers', 'alarm', 'calm-emotions', 'aid', 'lesser-restoration',
  // 3–9 круги: те же две причины (список жреца у Божественной души, «псионические» у Аберрантного разума) и нужные таблице волн
  'hunger-of-hadar', 'sending', 'phantom-steed', 'evards-black-tentacles', 'summon-aberration', 'freedom-of-movement', 'summon-construct',
  'death-ward', 'hallucinatory-terrain', 'rarys-telepathic-bond', 'greater-restoration', 'wall-of-force', 'mislead'];

test('заклинания: ни одной ошибки формата, id не повторяются, книги и круги на месте', () => {
  const errs = checkRules(rules2014()).filter((e) => e.startsWith('spell '));
  assert.deepEqual(errs, []);
  assert.equal(new Set(allSpells.map((s) => s.id)).size, allSpells.length);
  for (const s of allSpells) assert.ok(BOOKS[s.book], `${s.id}: книга «${s.book}»`);
  for (const [lvl, n] of Object.entries(COUNTS)) assert.equal(spells.filter((s) => s.lvl === Number(lvl)).length, n, `круг ${lvl}`);
});

test('каждое заклинание в списке чародея (основном или из «Котла Таши»), нужно происхождению или расе', () => {
  for (const s of spells) {
    const own = s.lists.includes('sorcerer') || (s.listsOpt || []).includes('sorcerer');
    assert.ok(own || FOR_ORIGINS.includes(s.id) || RACE_SPELLS.includes(s.id) || FEAT_SPELLS.includes(s.id) || COLLEGE_SPELLS.includes(s.id), `${s.id}: ни в списке чародея, ни у происхождения, ни у расы, ни у черты, ни у факультета`);
  }
  // необязательный список «Котла Таши» у чародея: десять заклинаний (четыре до 3 круга и шесть с 3 по 7), без чародея в основном списке
  const opt = spells.filter((s) => !s.lists.includes('sorcerer') && (s.listsOpt || []).includes('sorcerer')).map((s) => s.id).sort();
  assert.deepEqual(opt, ['flame-blade', 'flaming-sphere', 'grease', 'magic-weapon', 'bigbys-hand', 'demiplane', 'fire-shield', 'flesh-to-stone', 'otilukes-freezing-sphere', 'vampiric-touch'].sort());
});

/** показать кости: заговор — по ступени, остальное — по ячейке. */
const dice = (/** @type {string} */ f, /** @type {Record<string, number>} */ v) => showDice(toDice(f, v));

/** Заговоры: id → [кость урона, вид] и ступени 1–4 (бросок растёт на 5, 11 и 17 уровнях). */
const CANTRIP_DMG = {
  'fire-bolt': ['d10', 'fire'], 'ray-of-frost': ['d8', 'cold'], 'chill-touch': ['d8', 'necro'], 'shocking-grasp': ['d8', 'elec'],
  'acid-splash': ['d6', 'acid'], 'poison-spray': ['d12', 'poi'], frostbite: ['d6', 'cold'], thunderclap: ['d6', 'snd'],
  'create-bonfire': ['d8', 'fire'], infestation: ['d6', 'poi'], 'lightning-lure': ['d8', 'elec'], 'sword-burst': ['d6', 'force'],
  'mind-sliver': ['d6', 'psy'], 'sacred-flame': ['d8', 'rad'],
};

test('заговоры: урон 1, 2, 3, 4 кости на ступенях, вид урона по книге', () => {
  for (const [id, [die, type]] of Object.entries(CANTRIP_DMG)) {
    const r = byId(id);
    assert.equal(r.lvl, 0, id);
    assert.equal(r.dmg.length, 1, id);
    assert.equal(r.dmg[0].t, type, `${id}: вид урона`);
    for (const tier of [1, 2, 3, 4]) assert.equal(dice(r.dmg[0].d, { tier }), `${tier}к${die.slice(1)}`, `${id}, ступень ${tier}`);
  }
  assert.equal(byId('fire-bolt').atk, 'ranged-spell');
  assert.equal(byId('ray-of-frost').atk, 'ranged-spell');
  assert.equal(byId('chill-touch').atk, 'ranged-spell');
  assert.equal(byId('shocking-grasp').atk, 'melee-spell');
});

/** Заклинания с уроном: id → [бросок на ячейке своего круга, на ячейке на круг выше, на ячейке на два круга выше]. */
const SLOT_DMG = {
  'burning-hands': [1, '3к6', '4к6', '5к6'], thunderwave: [1, '2к8', '3к8', '4к8'], 'witch-bolt': [1, '1к12', '2к12', '3к12'],
  'chromatic-orb': [1, '3к8', '4к8', '5к8'], 'ray-of-sickness': [1, '2к8', '3к8', '4к8'], catapult: [1, '3к8', '4к8', '5к8'],
  'earth-tremor': [1, '1к6', '2к6', '3к6'], 'tashas-caustic-brew': [1, '2к4', '4к4', '6к4'], 'inflict-wounds': [1, '3к10', '4к10', '5к10'],
  'arms-of-hadar': [1, '2к6', '3к6', '4к6'], 'dissonant-whispers': [1, '3к6', '4к6', '5к6'], 'chaos-bolt': [1, '2к8 + 1к6', '2к8 + 2к6', '2к8 + 3к6'],
  shatter: [2, '3к8', '4к8', '5к8'], 'cloud-of-daggers': [2, '4к4', '6к4', '8к4'], 'flaming-sphere': [2, '2к6', '3к6', '4к6'],
  'aganazzars-scorcher': [2, '3к8', '4к8', '5к8'], 'dust-devil': [2, '1к8', '2к8', '3к8'], 'snillocs-snowball-swarm': [2, '3к6', '4к6', '5к6'],
  'dragons-breath': [2, '3к6', '4к6', '5к6'], 'mind-spike': [2, '3к8', '4к8', '5к8'], 'tashas-mind-whip': [2, '3к6', '3к6', '3к6'],
  'rimes-binding-ice': [2, '3к8', '4к8', '5к8'], 'wither-and-bloom': [2, '2к6', '3к6', '4к6'], 'spray-of-cards': [2, '2к10', '3к10', '4к10'],
  'maximilians-earthen-grasp': [2, '2к6', '2к6', '2к6'], 'scorching-ray': [2, '2к6', '2к6', '2к6'],
};

test('заклинания с ячейками: кости урона на своём круге и выше', () => {
  for (const [id, [first, ...want]] of Object.entries(SLOT_DMG)) {
    const base = /** @type {number} */ (first);
    const r = byId(id);
    assert.equal(r.lvl, base, `${id}: круг`);
    const d = (rules.spells.get(id).dmg || r.dmg).at(-1).d;
    want.forEach((w, i) => assert.equal(dice(d, { slot: base + i }), w, `${id}, ячейка ${base + i}`));
  }
  // у «Ледяного кинжала» два вида урона: 1к10 колющим при попадании и холод взрывом
  const knife = byId('ice-knife');
  assert.deepEqual(knife.dmg.map((x) => x.t), ['pierce', 'cold']);
  assert.deepEqual([1, 2, 3].map((slot) => dice(knife.dmg[1].d, { slot })), ['2к6', '3к6', '4к6']);
  assert.equal(dice(knife.dmg[0].d, { slot: 3 }), '1к10');
  // «Огненный шар» и «Палящий луч»: лучи считаются отдельно
  assert.deepEqual([2, 3, 4].map((slot) => evaluate(byId('scorching-ray').rep, { slot })), [3, 4, 5]);
  assert.deepEqual([1, 2, 3].map((slot) => evaluate(byId('magic-missile').rep, { slot })), [3, 4, 5]);
  assert.equal(dice(byId('magic-missile').dmg[0].d, {}), '1к4 + 1');
});

test('«Клинок пламени», «Теневой клинок», «Магическое оружие»: ступени от ячейки', () => {
  const blade = byId('flame-blade').dmg[0].d;
  assert.deepEqual([2, 3, 4, 5, 6, 7, 8, 9].map((slot) => dice(blade, { slot })), ['3к6', '3к6', '4к6', '4к6', '5к6', '5к6', '6к6', '6к6']);
  const shadow = byId('shadow-blade').dmg[0].d;
  assert.deepEqual([2, 3, 4, 5, 6, 7, 8].map((slot) => dice(shadow, { slot })), ['2к8', '3к8', '3к8', '4к8', '4к8', '5к8', '5к8']);
  const bonus = byId('magic-weapon').eff.mods.find((/** @type {any} */ m) => m.k === 'atk.weapon').v;
  assert.deepEqual([2, 3, 4, 5, 6, 7].map((slot) => evaluate(bonus, { slot })), [1, 1, 2, 2, 3, 3]);
});

test('кости «на сколько хитов», временные хиты и число целей растут с ячейкой по книге', () => {
  const sleep = byId('sleep').roll, spray = byId('color-spray').roll;
  assert.deepEqual([1, 2, 3].map((slot) => dice(sleep, { slot })), ['5к8', '7к8', '9к8']);
  assert.deepEqual([1, 2, 3].map((slot) => dice(spray, { slot })), ['6к10', '8к10', '10к10']);
  const thp = byId('false-life').thp;
  assert.deepEqual([1, 2, 3].map((slot) => dice(thp, { slot })), ['1к4 + 4', '1к4 + 9', '1к4 + 14']);
  assert.deepEqual([1, 2, 3].map((slot) => dice(byId('cure-wounds').heal, { slot, 'spell.mod': 3 })), ['1к8 + 3', '2к8 + 3', '3к8 + 3']);
  assert.deepEqual([2, 3, 4].map((slot) => evaluate(byId('hold-person').tgt.n, { slot })), [1, 2, 3]);
  assert.deepEqual([1, 2, 3].map((slot) => evaluate(byId('charm-person').tgt.n, { slot })), [1, 2, 3]);
  assert.deepEqual([1, 2, 3].map((slot) => evaluate(byId('bless').tgt.n, { slot })), [3, 4, 5]);
  assert.deepEqual([2, 3, 4].map((slot) => evaluate(byId('air-bubble').tgt.n, { slot })), [1, 3, 5]);
  const aid = byId('aid').eff.mods[0].v;
  assert.deepEqual([2, 3, 4].map((slot) => evaluate(aid, { slot })), [5, 10, 15]);
});

/** Время, дальность, компоненты, длительность — по книге, переписано руками. [время, дальность, компоненты, длительность, концентрация] */
const CAST = {
  'fire-bolt': ['action', 120, 'VS', 'inst', false], 'mage-hand': ['action', 30, 'VS', '1 min', false],
  mending: ['1 min', 'touch', 'VSM', 'inst', false], light: ['action', 'touch', 'VM', '1 h', false],
  prestidigitation: ['action', 10, 'VS', 'upto 1 h', false], 'true-strike': ['action', 30, 'S', '1 round', true],
  'blade-ward': ['action', 'self', 'VS', '1 round', false], thunderclap: ['action', 5, 'S', 'inst', false],
  'booming-blade': ['action', 'self', 'SM', '1 round', false], 'green-flame-blade': ['action', 'self', 'SM', 'inst', false],
  'magic-missile': ['action', 120, 'VS', 'inst', false], shield: ['reaction', 'self', 'VS', '1 round', false],
  'mage-armor': ['action', 'touch', 'VSM', '8 h', false], 'chromatic-orb': ['action', 90, 'VSM', 'inst', false],
  sleep: ['action', 90, 'VSM', '1 min', false], 'feather-fall': ['reaction', 60, 'VM', '1 min', false],
  'burning-hands': ['action', 'self', 'VS', 'inst', false], 'false-life': ['action', 'self', 'VSM', '1 h', false],
  'detect-magic': ['action', 'self', 'VS', '10 min', true], 'comprehend-languages': ['action', 'self', 'VSM', '1 h', false],
  'absorb-elements': ['reaction', 'self', 'S', '1 round', false], 'distort-value': ['1 min', 'touch', 'V', '8 h', false],
  'silvery-barbs': ['reaction', 60, 'V', 'inst', false], alarm: ['1 min', 30, 'VSM', '8 h', false],
  invisibility: ['action', 'touch', 'VSM', '1 h', true], 'misty-step': ['bonus', 'self', 'V', 'inst', false],
  'hold-person': ['action', 60, 'VSM', '1 min', true], suggestion: ['action', 30, 'VM', '8 h', true],
  'magic-weapon': ['bonus', 'touch', 'VS', '1 h', true], 'flame-blade': ['bonus', 'self', 'VSM', '10 min', true],
  'mirror-image': ['action', 'self', 'VS', '1 min', false], darkness: ['action', 60, 'VM', '10 min', true],
  'air-bubble': ['action', 60, 'S', '24 h', false], 'shadow-blade': ['bonus', 'self', 'VS', '1 min', true],
  'dragons-breath': ['bonus', 'touch', 'VSM', '1 min', true], 'aganazzars-scorcher': ['action', 30, 'VSM', 'inst', false],
  'darkvision': ['action', 'touch', 'VSM', '8 h', false], 'warp-sense': ['action', 'self', 'VSM', '1 min', true],
  'mind-spike': ['action', 60, 'S', '1 h', true], 'kinetic-jaunt': ['bonus', 'self', 'S', '1 min', true],
};

test('время, дальность, компоненты и длительность по книге', () => {
  for (const [id, [time, range, comp, dur, conc]] of Object.entries(CAST)) {
    const r = byId(id);
    assert.deepEqual([r.time, r.range, r.comp, r.dur, !!r.conc], [time, range, comp, dur, conc], id);
  }
  assert.deepEqual(byId('shield').when, ['hit', 'magic-missile']);
  assert.equal(byId('absorb-elements').when, 'damage-elemental');
  assert.equal(byId('feather-fall').when, 'fall');
  for (const id of ['alarm', 'detect-magic', 'comprehend-languages', 'find-familiar'].filter((x) => byId(x))) assert.equal(!!byId(id).ritual, true, id);
  for (const id of ['detect-thoughts', 'disguise-self', 'sleep', 'fire-bolt']) assert.equal(!!byId(id).ritual, false, id);
});

test('платные и особые материальные компоненты', () => {
  assert.deepEqual(byId('chromatic-orb').mat, { gp: 50, what: 'алмаз' });
  assert.deepEqual(byId('booming-blade').mat, { gp: 0.1 });
  assert.deepEqual(byId('green-flame-blade').mat, { gp: 0.1 });
  // заклинания рас: золотая пыль и соты с нефритом расходуются
  assert.deepEqual(byId('arcane-lock').mat, { gp: 25, eat: true, what: 'золотая пыль' });
  assert.deepEqual(byId('magic-mouth').mat, { gp: 10, eat: true, what: 'кусочек пчелиных сот и нефритовая пыль' });
  // остальные заклинания 0–2 круга без цены в книге
  const priced = spells.filter((s) => s.lvl <= 2 && s.mat).map((s) => s.id).sort();
  assert.deepEqual(priced, ['arcane-lock', 'augury', 'booming-blade', 'borrowed-knowledge', 'chromatic-orb', 'find-familiar', 'green-flame-blade', 'identify', 'magic-mouth']);
});

test('книги: откуда заклинание', () => {
  /** @type {Record<string, string>} */
  const book = {
    'fire-bolt': 'phb', 'chaos-bolt': 'xge', 'absorb-elements': 'xge', 'catapult': 'xge', 'ice-knife': 'xge', 'mind-sliver': 'tce',
    'booming-blade': 'tce', 'tashas-caustic-brew': 'tce', 'silvery-barbs': 'scc', 'kinetic-jaunt': 'scc', 'nathairs-mischief': 'ftd',
    'spray-of-cards': 'bmt', 'air-bubble': 'sais', 'warp-sense': 'paitm', 'distort-value': 'ai', 'dragons-breath': 'xge',
  };
  for (const [id, b] of Object.entries(book)) assert.equal(byId(id).book, b, id);
});

test('спасброски и атаки: какая характеристика и какая половина', () => {
  /** @type {Record<string, [string, boolean]>} */
  const save = {
    'acid-splash': ['dex', false], 'poison-spray': ['con', false], thunderwave: ['con', true], 'burning-hands': ['dex', true],
    shatter: ['con', true], 'hold-person': ['wis', false], 'dust-devil': ['str', true], 'mind-spike': ['wis', true],
    'dragons-breath': ['dex', true], web: ['dex', false], suggestion: ['wis', false], bane: ['cha', false],
  };
  for (const [id, [ab, half]] of Object.entries(save)) assert.deepEqual([byId(id).save.ab, !!byId(id).save.half], [ab, half], id);
  assert.equal(byId('witch-bolt').atk, 'ranged-spell');
  assert.equal(byId('flame-blade').atk, 'melee-spell');
  assert.equal(byId('inflict-wounds').atk, 'melee-spell');
  assert.equal(byId('chromatic-orb').dmg[0].t.length, 6);
});

test('заклинания других классов, нужные расам: цифры по книге', () => {
  // id → [круг, время, дальность, компоненты, длительность, концентрация, ритуал, спасбросок]
  /** @type {Record<string, any[]>} */
  const BOOK = {
    druidcraft: [0, 'action', 30, 'VS', 'inst', false, false, null],
    'produce-flame': [0, 'action', 'self', 'VS', '10 min', false, false, null],
    thaumaturgy: [0, 'action', 30, 'V', 'upto 1 min', false, false, null],
    'vicious-mockery': [0, 'action', 60, 'V', 'inst', false, false, 'wis'],
    'animal-friendship': [1, 'action', 30, 'VSM', '24 h', false, false, 'wis'],
    'armor-of-agathys': [1, 'action', 'self', 'VSM', '1 h', false, false, null],
    'create-or-destroy-water': [1, 'action', 30, 'VSM', 'inst', false, false, null],
    'detect-poison-and-disease': [1, 'action', 'self', 'VSM', '10 min', true, true, null],
    entangle: [1, 'action', 90, 'VS', '1 min', true, false, 'str'],
    'faerie-fire': [1, 'action', 60, 'V', '1 min', true, false, 'dex'],
    'hellish-rebuke': [1, 'reaction', 60, 'VS', 'inst', false, false, 'dex'],
    hex: [1, 'bonus', 90, 'VSM', '1 h', true, false, null],
    'hunters-mark': [1, 'bonus', 90, 'V', '1 h', true, false, null],
    'purify-food-and-drink': [1, 'action', 10, 'VS', 'inst', false, true, null],
    'searing-smite': [1, 'bonus', 'self', 'V', '1 min', true, false, null],
    'speak-with-animals': [1, 'action', 'self', 'VS', '10 min', false, true, null],
    'tensers-floating-disk': [1, 'action', 30, 'VSM', '1 h', false, true, null],
    'unseen-servant': [1, 'action', 60, 'VSM', '1 h', false, true, null],
    'arcane-lock': [2, 'action', 'touch', 'VSM', 'disp', false, false, null],
    'branding-smite': [2, 'bonus', 'self', 'V', '1 min', true, false, null],
    enthrall: [2, 'action', 60, 'VS', '1 min', false, false, 'wis'],
    'locate-object': [2, 'action', 'self', 'VSM', '10 min', true, false, null],
    'magic-mouth': [2, '1 min', 30, 'VSM', 'disp', false, true, null],
    'pass-without-trace': [2, 'action', 'self', 'VSM', '1 h', true, false, null],
    'spike-growth': [2, 'action', 150, 'VSM', '10 min', true, false, null],
  };
  assert.deepEqual(Object.keys(BOOK).sort(), [...RACE_SPELLS].sort());
  for (const [id, [lvl, time, range, comp, dur, conc, ritual, save]] of Object.entries(BOOK)) {
    const s = byId(id);
    assert.deepEqual([s.lvl, s.time, s.range, s.comp, s.dur, !!s.conc, !!s.ritual, s.save?.ab ?? null], [lvl, time, range, comp, dur, conc, ritual, save], id);
    assert.equal(s.book, 'phb', id);
  }
  // урон: Адское возмездие 2к10 огнём (+1к10 за круг), Злая насмешка к4 психической, Сотворение пламени к8 огнём
  assert.equal(dice(byId('hellish-rebuke').dmg[0].d, { slot: 1 }), '2к10');
  assert.equal(dice(byId('hellish-rebuke').dmg[0].d, { slot: 3 }), '4к10');
  assert.equal(dice(byId('vicious-mockery').dmg[0].d, { tier: 4 }), '4к4');
  assert.equal(dice(byId('produce-flame').dmg[0].d, { tier: 2 }), '2к8');
  assert.equal(byId('armor-of-agathys').thp, '5*slot');
  assert.equal(byId('hellish-rebuke').when, 'damage');
});

test('заклинания других классов, нужные чертам: цифры по книге', () => {
  // id → [круг, время, дальность, компоненты, длительность, концентрация, ритуал, спасбросок, списки]
  /** @type {Record<string, any[]>} */
  const BOOK = {
    guidance: [0, 'action', 'touch', 'VS', '1 min', true, false, null, 'artificer cleric druid'],
    'spare-the-dying': [0, 'action', 'touch', 'VS', 'inst', false, false, null, 'artificer cleric'],
    command: [1, 'action', 60, 'V', '1 round', false, false, 'wis', 'cleric paladin'],
    'detect-evil-and-good': [1, 'action', 'self', 'VS', '10 min', true, false, null, 'cleric paladin'],
    'find-familiar': [1, '1 h', 10, 'VSM', 'inst', false, true, null, 'wizard'],
    goodberry: [1, 'action', 'touch', 'VSM', 'inst', false, false, null, 'druid ranger'],
    longstrider: [1, 'action', 'touch', 'VSM', '1 h', false, false, null, 'artificer bard druid ranger wizard'],
    sanctuary: [1, 'bonus', 30, 'VSM', '1 min', false, false, null, 'artificer cleric'],
    augury: [2, '1 min', 'self', 'VSM', 'inst', false, true, null, 'cleric'],
    nondetection: [3, 'action', 'touch', 'VSM', '8 h', false, false, null, 'bard ranger wizard'],
  };
  assert.deepEqual(Object.keys(BOOK).sort(), [...FEAT_SPELLS].sort());
  for (const [id, [lvl, time, range, comp, dur, conc, ritual, save, lists]] of Object.entries(BOOK)) {
    const s = byId(id);
    assert.deepEqual([s.lvl, s.time, s.range, s.comp, s.dur, !!s.conc, !!s.ritual, s.save?.ab ?? null, s.lists.join(' ')], [lvl, time, range, comp, dur, conc, ritual, save, lists], id);
    assert.equal(s.book, 'phb', id);
  }
  // «Котёл Таши» добавляет: Гадание друиду и волшебнику, Приказ барду
  assert.deepEqual(byId('augury').listsOpt, ['druid', 'wizard']);
  assert.deepEqual(byId('command').listsOpt, ['bard']);
  assert.deepEqual(byId('augury').mat, { gp: 25, what: 'гадальные палочки, кости или другие знаки' });
  assert.deepEqual(byId('nondetection').mat, { gp: 25, eat: true, what: 'алмазная пыль' });
  assert.deepEqual(byId('find-familiar').mat, { gp: 10, eat: true, what: 'уголь, благовония и травы' });
});
