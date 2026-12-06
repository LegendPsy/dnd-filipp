// Заклинания изобретателя: весь список изобретателя «Котла Таши» (и добавки других книг 2014) есть в правилах, и «Терновый кнут»,
// внесённый тредом изобретателя. Список сверен с английским оригиналом (зеркало 5etools, spells/sources.json: class и classVariant
// с источником TCE — PHB, XGE, TCE, FTD, SCC, AAG; без 2024). «Связанные знаки» (Linked Glyphs, бесплатное приключение AitFR) не внесены:
// книги нет в dict.BOOKS. Цифры «Тернового кнута» переписаны руками из PHB 2014 (стр. 282). Русское название по памяти dnd.su, ждёт сверки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { rules2014 } from '../../rules/2014/index.js';

const rules = makeRules(rules2014());
const byId = (/** @type {string} */ id) => rules.spells.get(id);

/** Список изобретателя по кругам 0–5 (у изобретателя нет кругов выше 5). */
const LIST = {
  0: ['acid-splash', 'booming-blade', 'create-bonfire', 'dancing-lights', 'fire-bolt', 'frostbite', 'green-flame-blade', 'guidance', 'light', 'lightning-lure', 'mage-hand',
    'magic-stone', 'mending', 'message', 'poison-spray', 'prestidigitation', 'ray-of-frost', 'resistance', 'shocking-grasp', 'spare-the-dying', 'sword-burst', 'thorn-whip', 'thunderclap'],
  1: ['absorb-elements', 'alarm', 'catapult', 'cure-wounds', 'detect-magic', 'disguise-self', 'expeditious-retreat', 'faerie-fire', 'false-life', 'feather-fall', 'grease',
    'identify', 'jump', 'longstrider', 'purify-food-and-drink', 'sanctuary', 'snare', 'tashas-caustic-brew'],
  2: ['aid', 'air-bubble', 'alter-self', 'arcane-lock', 'blur', 'continual-flame', 'darkvision', 'enhance-ability', 'enlarge-reduce', 'heat-metal', 'invisibility',
    'kinetic-jaunt', 'lesser-restoration', 'levitate', 'magic-mouth', 'magic-weapon', 'protection-from-poison', 'pyrotechnics', 'rope-trick', 'see-invisibility',
    'skywrite', 'spider-climb', 'vortex-warp', 'web'],
  3: ['ashardalons-stride', 'blink', 'catnap', 'create-food-and-water', 'dispel-magic', 'elemental-weapon', 'flame-arrows', 'fly', 'glyph-of-warding', 'haste',
    'intellect-fortress', 'protection-from-energy', 'revivify', 'tiny-servant', 'water-breathing', 'water-walk'],
  4: ['arcane-eye', 'elemental-bane', 'fabricate', 'freedom-of-movement', 'leomunds-secret-chest', 'mordenkainens-faithful-hound', 'mordenkainens-private-sanctum',
    'otilukes-resilient-sphere', 'stone-shape', 'stoneskin', 'summon-construct'],
  5: ['animate-objects', 'bigbys-hand', 'create-spelljamming-helm', 'creation', 'greater-restoration', 'skill-empowerment', 'transmute-rock', 'wall-of-stone'],
};

test('весь список изобретателя книг 2014 есть в правилах, круги на месте, ни одного лишнего', () => {
  const all = Object.values(LIST).flat();
  assert.equal(all.length, 100);
  for (const [lvl, ids] of Object.entries(LIST)) {
    for (const id of ids) {
      assert.ok(byId(id)?.lists.includes('artificer'), `${id}: нет в списке изобретателя`);
      assert.equal(byId(id).lvl, Number(lvl), `${id}: круг`);
    }
  }
  const have = [...rules.spells.values()].filter((s) => s.lists.includes('artificer') || (s.listsOpt || []).includes('artificer')).map((s) => s.id).sort();
  assert.deepEqual(have, [...all].sort());
});

test('«Терновый кнут»: цифры по книге', () => {
  const s = byId('thorn-whip');
  assert.deepEqual([s.lvl, s.school, s.time, s.range, s.comp, s.dur, s.conc, s.atk, s.dmg, s.lists, s.book],
    [0, 'transmutation', 'action', 30, 'VSM', 'inst', undefined, 'melee-spell', [{ d: '(tier)d6', t: 'pierce' }], ['artificer', 'druid'], 'phb']);
  assert.ok(/[а-яё]/i.test(s.n));
});

test('заклинания специальностей изобретателя все есть в правилах', () => {
  for (const sub of ['alchemist', 'armorer', 'artillerist', 'battle-smith']) {
    const rec = rules.subclasses.get(sub);
    const grants = rec.feats.flatMap((/** @type {any} */ f) => f.spells || []).filter((/** @type {any} */ g) => g.how === 'prepared');
    assert.equal(grants.length, 10, `${sub}: десять заклинаний специальности`);
    for (const g of grants) assert.ok(byId(g.id), `${sub}: ${g.id}`);
  }
});
