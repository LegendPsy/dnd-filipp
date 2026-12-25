// И14: кнопки вещей «только текстом» (rules/2014/items/buttons.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { items } from '../../rules/2014/items/index.js';
import { BUTTONS } from '../../rules/2014/items/buttons.js';
import { BOOKS } from '../../rules/2014/items/check-books.js';
import { ADVENTURES } from '../../rules/2014/items/check-adv.js';

/** Кнопки, которые последняя сверка с книгой заменила другими. */
const gone = new Set([...Object.values(BOOKS), ...Object.values(ADVENTURES)].flatMap((x) => x.dropActs || []));
const by = new Map(items.map((x) => [x.id, /** @type {any} */ (x)]));

test('кнопки вещей: каждая вещь есть, у каждой кнопки пометка, id не повторяются', () => {
  const ids = new Set();
  for (const [id, b] of Object.entries(BUTTONS)) {
    const item = by.get(id);
    assert.ok(item, `нет вещи ${id}`);
    for (const a of b.acts) {
      assert.ok(a.note && a.note.length > 10, `${a.id}: нет пометки`);
      assert.ok(!ids.has(a.id), `${a.id} повторяется`);
      ids.add(a.id);
      assert.ok(gone.has(a.id) || item.acts.some((/** @type {any} */ x) => x.id === a.id), `${a.id} не попала в вещь`);
    }
  }
  assert.ok(Object.keys(BUTTONS).length >= 150);
});

test('кнопки вещей: никаких таймеров, «раз в день» только через длинный отдых', () => {
  for (const b of Object.values(BUTTONS)) {
    for (const a of b.acts) {
      if (!a.use) continue;
      const on = [a.use.on].flat();
      assert.ok(on.every((/** @type {string} */ o) => ['dawn', 'long', 'short', 'never'].includes(o)), `${a.id}: ${on}`);
    }
  }
});

test('кнопки вещей: числа сверены (комета, пирослияние, рог взрыва, Сл карт)', () => {
  const act = (/** @type {string} */ id, /** @type {number} */ i = 0) => by.get(id).acts.find((/** @type {any} */ a) => a.id.startsWith(id + '-b') && a.id.endsWith('b' + (i + 1)));
  const comet = act('comet-card');
  assert.deepEqual(comet.save, { ab: 'dex', dc: 17, half: true });
  assert.deepEqual(comet.dmg.map((/** @type {any} */ d) => d.d), ['6d6', '6d6']);
  assert.equal(act('pyroconverger').save.dc, 13);
  assert.equal(act('horn-of-blasting').dmg[0].d, '5d6');
  for (const id of ['void-card', 'donjon-card', 'euryale-card', 'balance-card']) assert.equal(act(id).save.dc, 17);
});
