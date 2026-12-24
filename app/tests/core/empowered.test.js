// Усиленное заклинание (Алексей 2026-12-24: «работает иногда, но не так, как в старом листе»): игрок выбирает кости сам,
// у лучей, брошенных вместе, запас костей общий, суммы сходятся с костями, чужие кости (Сглаз) не трогаются.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { journal, play } from '../../engine/core/journal.js';
import { SORC5 } from '../../samples/sorc5.js';

const rules = makeRules(rules2014());
const hero = structuredClone(SORC5);
for (const lv of hero.build.lv) if (lv.picks?.metamagic) lv.picks.metamagic = ['transmuted', 'empowered'];
const j0 = journal(hero);
/** Кости ядра по заказу: номера граней с единицы. @param {number[]} v */
const dice = (...v) => ({ src: () => { assert.ok(v.length, 'лишний бросок'); return /** @type {number} */ (v.shift()) - 1; } });
const sp = (/** @type {any} */ j) => derive(j.hero, rules).res['sorcery-points'].left;
/** Кости урона по броскам. @param {any} r */
const rolled = (r) => (r.out.dmg || r.out.cast.rolls).map((/** @type {string} */ id) => r.journal.hero.log.find((/** @type {any} */ e) => e.id === id).dice.map((/** @type {any} */ d) => d.v));
const rays = { t: 'attack', with: 'scorching-ray', mode: 'dmg', rays: [false, false], slot: 2, meta: ['empowered'] };

test('лучи вместе: выбраны кости разных лучей, суммы каждого луча и общая сходятся с костями', () => {
  const r = play(j0, { ...rays, redice: [1, 2] }, rules, dice(6, 1, 2, 5, 4, 3));
  assert.equal(r.no, undefined);
  assert.deepEqual(rolled(r), [[6, 4], [3, 5]]);
  assert.equal(r.out.sum.total, 18);
  assert.deepEqual(r.out.rays.map((/** @type {any} */ x) => x.total), [10, 8]);
  assert.equal(r.out.sum.by.fire, 18);
  assert.equal(sp(j0) - sp(r.journal), 1);
});

test('лучи вместе без выбора: у первого луча всё высоко — перебрасываются слабые кости второго', () => {
  const r = play(j0, rays, rules, dice(6, 6, 1, 1, 5, 5));
  assert.deepEqual(rolled(r), [[6, 6], [5, 5]]);
  assert.equal(r.out.sum.total, 22);
});

test('лучи по очереди: у второго луча Усиленное тоже работает', () => {
  const r = play(j0, { ...rays, rays: [false], from: 1, redice: [0] }, rules, dice(1, 6, 5));
  assert.deepEqual(rolled(r), [[5, 6]]);
  assert.equal(sp(j0) - sp(r.journal), 1);
});

test('Огненный шар: можно перебросить любую кость, даже высокую; остальные прежние', () => {
  const r = play(j0, { t: 'cast', spell: 'fireball', slot: 3, meta: ['empowered'], redice: [0, 7] }, rules, dice(6, 2, 2, 2, 2, 2, 2, 1, 1, 6));
  assert.deepEqual(rolled(r), [[1, 2, 2, 2, 2, 2, 2, 6]]);
});

test('неверный выбор — отказ, единица цела', () => {
  for (const redice of [[], [0, 0], [9], [0, 1, 2, 3, 4], 'x']) {
    const r = play(j0, { ...rays, rays: [false, false, false], redice }, rules, { src: () => 0 });
    assert.ok(r.no, JSON.stringify(redice));
  }
});

test('лучи по очереди: единица и запас костей одни на всё заклинание (Sage Advice)', () => {
  const cha = Math.max(1, derive(j0.hero, rules).mod.cha);
  assert.ok(cha >= 3, 'Харизма героя не меньше +3');
  // первый луч: одна кость; второй: две; дальше — остаток, без новой платы
  const a = play(j0, { ...rays, rays: [false], redice: [0] }, rules, dice(1, 6, 5));
  const b = play(a.journal, { ...rays, rays: [false], from: 1, redice: [0, 1] }, rules, dice(1, 1, 4, 4));
  assert.equal(b.no, undefined);
  assert.equal(b.out.empowered.max, cha - 1);
  assert.equal(sp(j0) - sp(b.journal), 1, 'заплачено один раз');
  let j = b.journal;
  if (cha > 3) j = play(j, { ...rays, rays: [false], from: 2, redice: Array.from({ length: cha - 3 }, (_, i) => i) }, rules, dice(1, 1, ...Array(cha - 3).fill(4))).journal;
  const over = play(j, { ...rays, rays: [false], from: 2, redice: [0] }, rules, dice(1, 1, 4));
  assert.equal(over.no?.code, 'meta-many');
  // новое заклинание — новый запас
  const next = play(j, { t: 'cast', spell: 'scorching-ray', slot: 2 }, rules, { src: () => 4 });
  const c = play(next.journal, { ...rays, rays: [false], redice: [0] }, rules, dice(1, 1, 4));
  assert.equal(c.out.empowered.max, cha);
  assert.equal(sp(j0) - sp(c.journal), 2);
});
