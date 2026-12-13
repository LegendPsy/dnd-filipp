// Цена усиления в лотке (Алексей 2026-12-13): всё, что может закончиться, видно до «Применить» —
// ход (действие, бонусное, реакция), использования, очки, ячейки, заряды, сама вещь, хиты.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { costOf } from '../../engine/ui/tray-boost.js';

test('цена: ход и всё, что списала проба', () => {
  const sh = { res: { own: { left: 1, max: 1 }, sp: { n: 'Единицы чародейства', left: 5 } }, slots: [{ lvl: 1, left: 2 }, { lvl: 2, left: 1 }], charges: { w: { left: 3 } } };
  const sh2 = { res: { own: { left: 0 }, sp: { left: 3 } }, slots: [{ lvl: 1, left: 1 }, { lvl: 2, left: 1 }], charges: { w: { left: 2 } } };
  const h = { bag: { items: [{ uid: 'p', n: 2 }, { uid: 's', n: 1 }] }, state: { hp: { cur: 20 } } };
  const h2 = { bag: { items: [{ uid: 'p', n: 1 }] }, state: { hp: { cur: 18 } } };
  assert.deepEqual(costOf({ cost: 'bonus' }, sh, sh2, h, h2, 'own'), [
    'бонусное действие', '1 использование', '2 · Единицы чародейства', 'ячейка 1 круга', '1 заряд',
    'вещь расходуется, останется 1', 'вещь расходуется, это последняя', '2 хита',
  ]);
});

test('цена: свободное умение без трат — пусто', () => {
  const sh = { res: {}, slots: [], charges: {} };
  assert.deepEqual(costOf({ cost: 'free' }, sh, sh, {}, {}, 'x'), []);
});

test('цена после броска по описанию: очки и ход', async () => {
  const { payWords } = await import('../../engine/ui/tray-boost.js');
  const sh = { res: { 'sorcery-points': { n: 'Единицы чародейства', left: 3 } } };
  assert.deepEqual(payWords({ cost: 'free', pay: [{ res: 'sorcery-points', n: 1 }] }, sh, 'magical-guidance'), ['1 · Единицы чародейства']);
  assert.deepEqual(payWords({ cost: 'reaction', pay: [{ slot: 1 }] }, sh, 'x'), ['реакция', 'ячейка 1 круга']);
});
