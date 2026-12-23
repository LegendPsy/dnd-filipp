// Заклинания факультетов Стриксхейвена (18 недостающих) и их связь с предысториями.
// Цифры переписаны руками из английских книг (PHB, SCC), не вычислены из данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { toDice, showDice } from '../../engine/format/formula.js';
import { rules2014 } from '../../rules/2014/index.js';
import { backgrounds } from '../../rules/2014/backgrounds/index.js';
import { COLLEGE_SPELLS } from './helpers.js';
import { wholeSpell } from '../helpers/spell-book.js';

const rules = makeRules(rules2014());
const byId = (/** @type {string} */ id) => wholeSpell(rules.spells.get(id));

/** id → [круг, школа, время, дальность, компоненты, длительность, концентрация, ритуал, книга]. */
const BOOK = {
  'guiding-bolt': [1, 'evocation', 'action', 120, 'VS', '1 round', false, false, 'phb'],
  identify: [1, 'divination', '1 min', 'touch', 'VSM', 'inst', false, true, 'phb'],
  'borrowed-knowledge': [2, 'divination', 'action', 'self', 'VSM', '1 h', false, false, 'scc'],
  revivify: [3, 'necromancy', 'action', 'touch', 'VSM', 'inst', false, false, 'phb'],
  'aura-of-vitality': [3, 'evocation', 'action', 'self', 'V', '1 min', true, false, 'phb'],
  'beacon-of-hope': [3, 'abjuration', 'action', 30, 'VS', '1 min', true, false, 'phb'],
  'speak-with-dead': [3, 'necromancy', 'action', 10, 'VSM', '10 min', false, false, 'phb'],
  'spirit-guardians': [3, 'conjuration', 'action', 'self', 'VSM', '10 min', true, false, 'phb'],
  'arcane-eye': [4, 'divination', 'action', 30, 'VSM', '1 h', true, false, 'phb'],
  compulsion: [4, 'enchantment', 'action', 30, 'VS', '1 min', true, false, 'phb'],
  'control-water': [4, 'transmutation', 'action', 300, 'VSM', '10 min', true, false, 'phb'],
  'stone-shape': [4, 'transmutation', 'action', 'touch', 'VSM', 'inst', false, false, 'phb'],
  'antilife-shell': [5, 'abjuration', 'action', 'self', 'VS', '1 h', true, false, 'phb'],
  'circle-of-power': [5, 'abjuration', 'action', 'self', 'V', '10 min', true, false, 'phb'],
  'conjure-elemental': [5, 'conjuration', '1 min', 90, 'VSM', '1 h', true, false, 'phb'],
  'flame-strike': [5, 'evocation', 'action', 60, 'VSM', 'inst', false, false, 'phb'],
  'legend-lore': [5, 'divination', '10 min', 'self', 'VSM', 'inst', false, false, 'phb'],
  passwall: [5, 'transmutation', 'action', 30, 'VSM', '1 h', false, false, 'phb'],
};

test('факультеты: 18 заклинаний на месте, поля равны книге', () => {
  assert.deepEqual(Object.keys(BOOK).sort(), [...COLLEGE_SPELLS].sort());
  for (const [id, [lvl, school, time, range, comp, dur, conc, ritual, book]] of Object.entries(BOOK)) {
    const s = byId(id);
    assert.deepEqual([s.lvl, s.school, s.time, s.range, s.comp, s.dur, !!s.conc, !!s.ritual, s.book], [lvl, school, time, range, comp, dur, conc, ritual, book], id);
  }
});

test('факультеты: списки классов (основной и необязательный «Котла Таши»)', () => {
  const L = (/** @type {string} */ id) => [byId(id).lists.join(' '), (byId(id).listsOpt || []).join(' ')];
  assert.deepEqual(L('revivify'), ['artificer cleric paladin', 'druid ranger']);
  assert.deepEqual(L('aura-of-vitality'), ['paladin', 'cleric druid']);
  assert.deepEqual(L('speak-with-dead'), ['bard cleric', 'wizard']);
  assert.deepEqual(L('guiding-bolt'), ['cleric', '']);
  assert.deepEqual(L('identify'), ['artificer bard wizard', '']);
  assert.deepEqual(L('borrowed-knowledge'), ['bard cleric warlock wizard', '']);
  assert.deepEqual(L('compulsion'), ['bard', '']);
  assert.deepEqual(L('passwall'), ['wizard', '']);
  assert.deepEqual(L('conjure-elemental'), ['druid wizard', '']);
});

test('факультеты: цифры урона и лечения', () => {
  const dice = (/** @type {string} */ f, /** @type {Record<string, number>} */ v) => showDice(toDice(f, v));
  const gb = byId('guiding-bolt');
  assert.deepEqual([1, 2, 3].map((slot) => dice(gb.dmg[0].d, { slot })), ['4к6', '5к6', '6к6']);
  assert.equal(gb.dmg[0].t, 'rad');
  assert.equal(gb.atk, 'ranged-spell');
  const sg = byId('spirit-guardians');
  assert.deepEqual([3, 4, 5].map((slot) => dice(sg.dmg[0].d, { slot })), ['3к8', '4к8', '5к8']);
  assert.deepEqual(sg.dmg[0].t, ['rad', 'necro']);
  assert.deepEqual([sg.save.ab, sg.save.half, sg.area.shape, sg.area.size], ['wis', true, 'emanation', 15]);
  const fs = byId('flame-strike');
  assert.deepEqual(fs.dmg.map((/** @type {any} */ d) => [d.d, d.t]), [['4d6', 'fire'], ['4d6', 'rad'], ['(slot-5)d6', ['fire', 'rad']]]);
  assert.deepEqual([fs.save.ab, fs.save.half, fs.area.shape, fs.area.size, fs.area.h], ['dex', true, 'cylinder', 10, 40]);
  assert.equal(dice(byId('aura-of-vitality').heal, {}), '2к6');
  assert.deepEqual(byId('aura-of-vitality').area, { shape: 'emanation', size: 30 });
  assert.deepEqual(byId('antilife-shell').area, { shape: 'emanation', size: 10 });
  assert.deepEqual(byId('circle-of-power').area, { shape: 'emanation', size: 30 });
  assert.deepEqual(byId('control-water').area, { shape: 'cube', size: 100 });
});

test('факультеты: дорогие компоненты', () => {
  assert.deepEqual([byId('revivify').mat.gp, byId('revivify').mat.eat], [300, true]);
  assert.equal(byId('identify').mat.gp, 100);
  assert.equal(byId('borrowed-knowledge').mat.gp, 25);
  assert.equal(byId('legend-lore').mat.gp, 250);
});

/** Десять заклинаний факультета (по английской книге SCC). */
const COLLEGES = {
  'witherbloom-student': ['cure-wounds', 'inflict-wounds', 'lesser-restoration', 'wither-and-bloom', 'revivify', 'vampiric-touch', 'blight', 'death-ward', 'antilife-shell', 'greater-restoration'],
  'quandrix-student': ['entangle', 'guiding-bolt', 'enlarge-reduce', 'vortex-warp', 'aura-of-vitality', 'haste', 'control-water', 'freedom-of-movement', 'circle-of-power', 'passwall'],
  'lorehold-student': ['comprehend-languages', 'identify', 'borrowed-knowledge', 'locate-object', 'speak-with-dead', 'spirit-guardians', 'arcane-eye', 'stone-shape', 'flame-strike', 'legend-lore'],
  'prismari-student': ['chromatic-orb', 'thunderwave', 'flaming-sphere', 'kinetic-jaunt', 'haste', 'water-walk', 'freedom-of-movement', 'wall-of-fire', 'cone-of-cold', 'conjure-elemental'],
  'silverquill-student': ['dissonant-whispers', 'silvery-barbs', 'calm-emotions', 'darkness', 'beacon-of-hope', 'daylight', 'compulsion', 'confusion', 'dominate-person', 'rarys-telepathic-bond'],
};

test('факультеты: предыстория добавляет в список класса все десять заклинаний факультета', () => {
  for (const [bg, ids] of Object.entries(COLLEGES)) {
    const b = backgrounds.find((/** @type {any} */ x) => x.id === bg);
    assert.ok(b, bg);
    const grants = b.feats[0].spells || [];
    assert.deepEqual(grants.map((/** @type {any} */ g) => g.id), ids, bg);
    assert.ok(grants.every((/** @type {any} */ g) => g.how === 'list'), bg);
    for (const id of ids) assert.ok(byId(id), `${bg}: нет заклинания ${id}`);
  }
});
