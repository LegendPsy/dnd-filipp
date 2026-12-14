// Свои плитки «На меня наложили» (Алексей 2026-12-14): удержание закрепляет, закреплённые встают в свою группу,
// всего плиток без поиска не больше 18 — уходит частая из той же группы (правая нижняя), иначе из нижней группы.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onMeLayout, ONME_GROUPS } from '../../engine/ui/onme-groups.js';
import { onMePin, ONME_PINS_MAX } from '../../engine/core/things.js';

const count = (lay) => lay.reduce((a, x) => a + x.ids.length, 0);

test('onMeLayout: без своих — 18 частых в 5 группах', () => {
  const lay = onMeLayout([]);
  assert.equal(lay.length, 5);
  assert.equal(count(lay), 18);
});

test('onMeLayout: своя встаёт первой в свою группу, частая из той же группы уходит, всего 18', () => {
  const lay = onMeLayout([{ id: 'water-breathing', k: 'move' }]);
  const move = lay.find((x) => x.g.k === 'move');
  assert.deepEqual(move?.ids, ['water-breathing', 'haste', 'longstrider']);
  assert.equal(count(lay), 18);
});

test('onMeLayout: закреплённая частая не повторяется; «Другое» для неразобранных; 18 своих — только своё', () => {
  let lay = onMeLayout([{ id: 'fly', k: 'move' }]);
  assert.deepEqual(lay.find((x) => x.g.k === 'move')?.ids, ['fly', 'haste', 'longstrider']);
  lay = onMeLayout([{ id: 'tongues', k: '' }]);
  assert.deepEqual(lay.find((x) => x.g.k === 'other')?.ids, ['tongues']);
  assert.equal(count(lay), 18);
  const all = [...ONME_GROUPS[1].ids, ...ONME_GROUPS[4].ids].map((id, i) => ({ id, k: i < 9 ? 'roll' : 'foe' }));
  lay = onMeLayout(all);
  assert.deepEqual(lay.map((x) => x.g.k), ['roll', 'foe']);
  assert.equal(count(lay), 18);
});

test('onme.pin: закрепить, повтор — отказ, открепить; больше 18 — отказ «что сделать»', () => {
  const mk = () => {
    /** @type {any} */
    const c = { h: {}, ev: [], no(/** @type {string} */ code, /** @type {string} */ n) { const e = /** @type {any} */ (new Error(n)); e.code = code; throw e; }, emit(/** @type {string} */ t, /** @type {any} */ d) { this.ev.push([t, d]); } };
    return c;
  };
  const c = mk();
  onMePin(c, { id: 'fly', on: true });
  assert.deepEqual(c.h.prefs.onMe, ['fly']);
  assert.throws(() => onMePin(c, { id: 'fly', on: true }), (/** @type {any} */ e) => e.code === 'same');
  onMePin(c, { id: 'fly', on: false });
  assert.equal(c.h.prefs, undefined);
  for (let i = 0; i < ONME_PINS_MAX; i++) onMePin(c, { id: `x${i}`, on: true });
  assert.throws(() => onMePin(c, { id: 'y', on: true }), (/** @type {any} */ e) => e.code === 'full' && /удержите/.test(e.message));
});

test('закреплённые в трёх группах: каждая уступает своё, ряды не растут', () => {
  const lay = onMeLayout([
    { id: 'water-breathing', k: 'move' }, { id: 'motivational-speech', k: 'roll' }, { id: 'hex', k: 'foe' },
  ]);
  const n = Object.fromEntries(lay.map((r) => [r.g.k, r.ids.length]));
  assert.deepEqual(n, { guard: 3, roll: 6, hp: 3, move: 3, foe: 3 });
});
