// «Удвоенное заклинание» (Twinned Spell): к каким заклинаниям его можно применить.
// Правило книги (PHB 2014): заклинание нацеливается только на одно существо и дальность не «на себя».
// Разъяснение Sage Advice Compendium: заклинание не должно быть способно нацелиться больше чем на одно существо
// на том круге, которым его накладывают. Палящий луч, Волшебная стрела, Мистический заряд с 5 уровня — нельзя;
// Луч холода, Цветной шарик — можно; Удержание личности — только на 2 круге.
// Список ниже составлен вручную по текстам заклинаний: если поменялись данные заклинаний, а ответ ядра
// разошёлся со списком, сначала сверьте с книгой, потом правьте данные или rules/2014/spells/twin.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { Ctx } from '../../engine/core/ctx.js';
import { twinOk } from '../../engine/core/actions.js';
import { rules2014 } from '../../rules/2014/index.js';
import { testSorcerer } from './test-sorcerer.js';

const bundle = rules2014();
const rules = makeRules(bundle);
const spell = (/** @type {string} */ id) => bundle.spells.find((/** @type {any} */ s) => s.id === id);

/** Чародей уровня lvl (первые уровни тестового). @param {number} lvl */
function hero(lvl) {
  const h = testSorcerer();
  h.build.lv = h.build.lv.slice(0, lvl);
  return h;
}

/** Можно ли удвоить заклинание id кругом slot у чародея уровня lvl. @param {string} id @param {number} [slot] @param {number} [lvl] */
function can(id, slot, lvl = 5) {
  const s = spell(id);
  assert.ok(s, `нет заклинания ${id}`);
  return twinOk(new Ctx(hero(lvl), rules, {}), s, slot ?? s.lvl, { cls: 'sorcerer' });
}

/** Заклинания, которые на своём (базовом) круге можно удвоить. Всё остальное в данных — нельзя. */
const TWIN_BASE = [
  'chill-touch', 'fire-bolt', 'frostbite', 'gust', 'infestation', 'message', 'mind-sliver', 'poison-spray', 'ray-of-frost',
  'sacred-flame', 'thorn-whip', 'shocking-grasp', 'true-strike', 'vicious-mockery', 'guidance', 'spare-the-dying',
  'toll-the-dead', 'resistance', 'charm-person', 'chromatic-orb', 'cure-wounds', 'dissonant-whispers', 'ice-knife',
  'inflict-wounds', 'jump', 'mage-armor', 'protection-from-evil-and-good', 'ray-of-sickness', 'witch-bolt', 'animal-friendship',
  'hellish-rebuke', 'hex', 'hunters-mark', 'command', 'longstrider', 'sanctuary', 'guiding-bolt', 'identify', 'cause-fear',
  'tashas-hideous-laughter', 'healing-word', 'heroism', 'shield-of-faith', 'compelled-duel', 'beast-bond', 'air-bubble',
  'blindness-deafness', 'crown-of-madness', 'darkvision', 'dragons-breath', 'earthbind', 'enhance-ability', 'enlarge-reduce',
  'hold-person', 'invisibility', 'lesser-restoration', 'levitate', 'mind-spike', 'spider-climb', 'suggestion',
  'tashas-mind-whip', 'vortex-warp', 'melfs-acid-arrow', 'nystuls-magic-aura', 'ray-of-enfeeblement', 'barkskin',
  'protection-from-poison', 'warding-bond', 'animal-messenger', 'beast-sense', 'fortunes-favor', 'antagonize', 'counterspell',
  'dispel-magic', 'enemies-abound', 'fly', 'gaseous-form', 'haste', 'intellect-fortress', 'protection-from-energy', 'sending',
  'tongues', 'nondetection', 'revivify', 'bestow-curse', 'fast-friends', 'feign-death', 'life-transference', 'remove-curse',
  'banishment', 'blight', 'charm-monster', 'death-ward', 'dominate-beast', 'freedom-of-movement', 'greater-invisibility',
  'polymorph', 'raulothims-psychic-lance', 'stoneskin', 'elemental-bane', 'otilukes-resilient-sphere', 'phantasmal-killer',
  'dominate-person', 'enervation', 'greater-restoration', 'hold-monster', 'immolation', 'skill-empowerment', 'telekinesis',
  'geas', 'modify-memory', 'negative-energy-flood', 'planar-binding', 'contagion', 'raise-dead', 'awaken', 'disintegrate',
  'fizbans-platinum-shield', 'flesh-to-stone', 'mental-prison', 'true-seeing', 'ottos-irresistible-dance', 'harm', 'heal',
  'finger-of-death', 'power-word-pain', 'sequester', 'regenerate', 'resurrection', 'dominate-monster', 'power-word-stun',
  'feeblemind', 'maze', 'mind-blank', 'telepathy', 'power-word-kill', 'foresight', 'imprisonment', 'true-polymorph',
  'power-word-heal', 'true-resurrection', 'reincarnate',
  'sapping-sting', 'gift-of-alacrity', 'temporal-shunt', 'reality-break', 'time-ravage',
];

test('удвоить на базовом круге можно ровно заклинания из списка, остальные нельзя', () => {
  const got = bundle.spells.filter((/** @type {any} */ s) => can(s.id)).map((/** @type {any} */ s) => s.id).sort();
  const want = [...TWIN_BASE].sort();
  assert.deepEqual(got.filter((x) => !want.includes(x)), [], 'ядро разрешает лишнее');
  assert.deepEqual(want.filter((x) => !got.includes(x)), [], 'ядро запрещает то, что можно');
});

test('несколько лучей и дротиков — нельзя никогда', () => {
  for (const slot of [2, 3, 5, 9]) assert.equal(can('scorching-ray', slot), false, `Палящий луч, ${slot} круг`);
  for (const slot of [1, 2, 9]) assert.equal(can('magic-missile', slot), false, `Волшебная стрела, ${slot} круг`);
  assert.equal(can('jims-magic-missile', 1), false);
});

test('Мистический заряд: пока луч один (1–4 уровень) можно, с 5 уровня два луча — нельзя', () => {
  assert.equal(can('eldritch-blast', 0, 1), true);
  assert.equal(can('eldritch-blast', 0, 4), true);
  assert.equal(can('eldritch-blast', 0, 5), false);
});

test('цели растут с кругом — только базовый круг', () => {
  assert.equal(can('hold-person', 2), true);
  assert.equal(can('hold-person', 3), false);
  assert.equal(can('invisibility', 2), true);
  assert.equal(can('invisibility', 3), false);
  assert.equal(can('charm-person', 1), true);
  assert.equal(can('charm-person', 2), false);
  // цели не растут — можно на любом круге
  assert.equal(can('polymorph', 6), true);
  assert.equal(can('haste', 5), true);
});

test('«на себя», область, предмет, призыв — нельзя; Дыхание дракона (касание, одно существо) — можно', () => {
  for (const id of ['vampiric-touch', 'green-flame-blade', 'booming-blade', 'fireball', 'mage-hand', 'light', 'heat-metal', 'spiritual-weapon', 'summon-beast', 'find-familiar', 'chaos-bolt', 'silvery-barbs', 'acid-splash', 'bless']) {
    assert.equal(can(id), false, id);
  }
  assert.equal(can('dragons-breath'), true);
});

test('Палящий луч с «Удвоенным заклинанием» ядро не накладывает, Огненный снаряд — накладывает', () => {
  const h = hero(5);
  const ray = apply(h, { t: 'cast', spell: 'scorching-ray', slot: 2, meta: ['twinned'] }, rules, { src: () => 0 });
  assert.equal(ray.no?.code, 'meta-if');
  const bolt = apply(h, { t: 'cast', spell: 'fire-bolt', meta: ['twinned'] }, rules, { src: () => 0.5 });
  assert.notEqual(bolt.no?.code, 'meta-if');
});
