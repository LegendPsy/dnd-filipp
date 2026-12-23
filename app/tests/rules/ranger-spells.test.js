// Заклинания, внесённые тредом следопыта (F1): все заклинания списка следопыта книг 2014, которых не было.
// Цифры ниже переписаны руками из английской книги (PHB 2014, XGE, TCE), а не вычислены из данных.
// Русские названия взяты по памяти dnd.su и ждут сверки на компьютере Алексея (список — в памяти проекта, engine-ranger).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { evaluate, toDice, showDice } from '../../engine/format/formula.js';
import { rules2014 } from '../../rules/2014/index.js';
import { RANGER_SPELLS, RANGER_IDS } from './helpers.js';
import { wholeSpell } from '../helpers/spell-book.js';

const rules = makeRules(rules2014());
const byId = (/** @type {string} */ id) => wholeSpell(rules.spells.get(id));

/** Урон заклинания: свой, у заряда «следующее попадание» или лишней костью эффекта (dmg.dice.*, тред Б4). @param {any} r */
const dmgOf = (r) => r.dmg || r.eff?.acts?.find((/** @type {any} */ a) => a.next)?.dmg || (r.eff?.mods || []).filter((/** @type {any} */ m) => m.k.startsWith('dmg.dice.')).map((/** @type {any} */ m) => ({ d: m.v, t: m.t }));

test('17 заклинаний: по кругам 3, 6, 3, 2, 3; без ошибок формата', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((l) => (/** @type {any} */ (RANGER_SPELLS)[l] || []).length), [3, 6, 3, 2, 3]);
  assert.equal(new Set(RANGER_IDS).size, 17);
  assert.deepEqual(checkRules(rules2014()).filter((e) => e.startsWith('spell ')), []);
  for (const [lvl, ids] of Object.entries(RANGER_SPELLS)) for (const id of ids) {
    const s = byId(id);
    assert.ok(s, `${id}: нет записи`);
    assert.equal(s.lvl, Number(lvl), id);
    assert.ok(/[а-яё]/i.test(s.n), `${id}: нет русского названия`);
  }
});

test('весь список следопыта книг 2014 есть в правилах, ни одного лишнего', () => {
  // PHB 2014 стр. 211 (46), XGE (9), TCE (3 призыва), FTD (Огненная поступь), AAG (Воздушный пузырь);
  // «Котёл Таши» добавляет 11 из PHB необязательно.
  const base = [
    'alarm', 'animal-friendship', 'cure-wounds', 'detect-magic', 'detect-poison-and-disease', 'ensnaring-strike', 'fog-cloud', 'goodberry', 'hail-of-thorns', 'hunters-mark', 'jump', 'longstrider', 'speak-with-animals',
    'animal-messenger', 'barkskin', 'beast-sense', 'cordon-of-arrows', 'darkvision', 'find-traps', 'lesser-restoration', 'locate-animals-or-plants', 'locate-object', 'pass-without-trace', 'protection-from-poison', 'silence', 'spike-growth',
    'conjure-animals', 'conjure-barrage', 'daylight', 'lightning-arrow', 'nondetection', 'plant-growth', 'protection-from-energy', 'speak-with-plants', 'water-breathing', 'water-walk', 'wind-wall',
    'conjure-woodland-beings', 'freedom-of-movement', 'grasping-vine', 'locate-creature', 'stoneskin',
    'commune-with-nature', 'conjure-volley', 'swift-quiver', 'tree-stride',
    // XGE
    'absorb-elements', 'beast-bond', 'snare', 'zephyr-strike', 'healing-spirit', 'flame-arrows', 'guardian-of-nature', 'steel-wind-strike', 'wrath-of-nature',
    // TCE, FTD, AAG
    'summon-beast', 'summon-fey', 'summon-elemental', 'ashardalons-stride', 'air-bubble',
  ];
  const tce = ['entangle', 'searing-smite', 'aid', 'enhance-ability', 'gust-of-wind', 'magic-weapon', 'elemental-weapon', 'meld-into-stone', 'revivify', 'dominate-beast', 'greater-restoration'];
  assert.equal(base.length, 60);
  assert.equal(tce.length, 11);
  for (const id of base) assert.ok(byId(id)?.lists.includes('ranger'), `${id}: нет в основном списке следопыта`);
  for (const id of tce) {
    assert.ok(byId(id)?.listsOpt?.includes('ranger'), `${id}: нет в необязательном списке следопыта`);
    assert.ok(!byId(id).lists.includes('ranger'), `${id}: у следопыта только с «Котлом Таши»`);
  }
  const all = [...rules.spells.values()].filter((s) => s.lists.includes('ranger') || (s.listsOpt || []).includes('ranger')).map((s) => s.id).sort();
  assert.deepEqual(all, [...base, ...tce].sort());
  // у следопыта нет заговоров, круги 1–5
  assert.ok(all.every((id) => byId(id).lvl >= 1 && byId(id).lvl <= 5));
});

test('цифры новых: школа, время, дальность, длительность, концентрация, ритуал, компоненты, списки, книга', () => {
  /** id → [школа, время, дальность, длительность, концентрация, ритуал, компоненты, списки, книга] @type {Record<string, any[]>} */
  const want = {
    'hail-of-thorns': ['conjuration', 'bonus', 'self', '1 min', true, undefined, 'V', ['ranger'], 'phb'],
    'beast-bond': ['divination', 'action', 'touch', '10 min', true, undefined, 'VSM', ['druid', 'ranger'], 'xge'],
    'zephyr-strike': ['transmutation', 'bonus', 'self', '1 min', true, undefined, 'V', ['ranger'], 'xge'],
    'animal-messenger': ['enchantment', 'action', 30, '24 h', undefined, true, 'VSM', ['bard', 'druid', 'ranger'], 'phb'],
    'beast-sense': ['divination', 'action', 'touch', '1 h', true, true, 'S', ['druid', 'ranger'], 'phb'],
    'cordon-of-arrows': ['transmutation', 'action', 5, '8 h', undefined, undefined, 'VSM', ['ranger'], 'phb'],
    'locate-animals-or-plants': ['divination', 'action', 'self', 'inst', undefined, true, 'VSM', ['bard', 'druid', 'ranger'], 'phb'],
    'healing-spirit': ['conjuration', 'bonus', 60, '1 min', true, undefined, 'VS', ['druid', 'ranger'], 'xge'],
    'summon-beast': ['conjuration', 'action', 90, '1 h', true, undefined, 'VSM', ['druid', 'ranger'], 'tce'],
    'conjure-barrage': ['conjuration', 'action', 'self', 'inst', undefined, undefined, 'VSM', ['ranger'], 'phb'],
    'lightning-arrow': ['transmutation', 'bonus', 'self', '1 min', true, undefined, 'VS', ['ranger'], 'phb'],
    'speak-with-plants': ['transmutation', 'action', 'self', '10 min', undefined, undefined, 'VS', ['bard', 'druid', 'ranger'], 'phb'],
    'conjure-woodland-beings': ['conjuration', 'action', 60, '1 h', true, undefined, 'VSM', ['druid', 'ranger'], 'phb'],
    'guardian-of-nature': ['transmutation', 'bonus', 'self', '1 min', true, undefined, 'V', ['druid', 'ranger'], 'xge'],
    'conjure-volley': ['conjuration', 'action', 150, 'inst', undefined, undefined, 'VSM', ['ranger'], 'phb'],
    'swift-quiver': ['transmutation', 'bonus', 'touch', '1 min', true, undefined, 'VSM', ['ranger'], 'phb'],
    'wrath-of-nature': ['evocation', 'action', 120, '1 min', true, undefined, 'VS', ['druid', 'ranger'], 'xge'],
  };
  assert.deepEqual(Object.keys(want).sort(), [...RANGER_IDS].sort());
  for (const [id, row] of Object.entries(want)) {
    const s = byId(id);
    assert.deepEqual([s.school, s.time, s.range, s.dur, s.conc, s.ritual, s.comp, s.lists, s.book], row, id);
  }
  assert.equal(byId('summon-beast').mat.gp, 200);
});

test('урон и лечение растут по книге', () => {
  const dice = (/** @type {string} */ id, /** @type {number} */ slot, i = 0) => showDice(toDice(dmgOf(byId(id))[i].d, { slot }));
  // Град шипов: 1к10, +1к10 за круг, не больше 6к10
  assert.equal(dice('hail-of-thorns', 1), '1к10');
  assert.equal(dice('hail-of-thorns', 3), '3к10');
  assert.equal(dice('hail-of-thorns', 6), '6к10');
  assert.equal(dice('hail-of-thorns', 9), '6к10');
  // Стрела-молния: 4к8 на 3 круге, +1к8 за круг
  assert.equal(dice('lightning-arrow', 3), '4к8');
  assert.equal(dice('lightning-arrow', 5), '6к8');
  // Призыв шквала 3к8, Призыв залпа 8к8 — без роста
  assert.equal(dice('conjure-barrage', 3), '3к8');
  assert.equal(dice('conjure-volley', 5), '8к8');
  assert.equal(dice('cordon-of-arrows', 2), '1к6');
  // Исцеляющий дух: 1к6 на 2 круге, +1к6 за круг
  assert.equal(showDice(toDice(byId('healing-spirit').heal, { slot: 2 })), '1к6');
  assert.equal(showDice(toDice(byId('healing-spirit').heal, { slot: 4 })), '3к6');
  assert.deepEqual(byId('conjure-volley').area, { shape: 'cylinder', size: 40, h: 20 });
  assert.deepEqual(byId('conjure-barrage').area, { shape: 'cone', size: 60 });
  assert.equal(evaluate('min(slot, 6)', { slot: 8 }), 6);
});
