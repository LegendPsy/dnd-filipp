// Броски по правилам (A4): к20 с преимуществом, помехой, «не ниже», переброс единицы; кости урона по плану.
// Кубик честный (B2): значения только из rollDie; здесь проверяется, какое из них берётся.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rollD20, rollPlan } from '../../engine/core/dice.js';

/**
 * Источник, который выдаёт заранее известные грани (к20: число 0…19 даёт грань число+1).
 * @param {number[]} faces грани к20 по порядку
 */
const faces20 = (faces) => {
  let i = 0;
  return () => faces[i++] - 1;
};

test('обычный бросок: один кубик', () => {
  assert.deepEqual(rollD20({}, faces20([7])), { dice: [7], first: [7], kept: 7, adv: 0 });
});

test('преимущество — больший из двух, помеха — меньший', () => {
  assert.equal(rollD20({ adv: 1 }, faces20([4, 15])).kept, 15);
  assert.equal(rollD20({ adv: -1 }, faces20([4, 15])).kept, 4);
  assert.deepEqual(rollD20({ adv: 1 }, faces20([4, 15])).dice, [4, 15], 'на стол ложатся оба');
});

test('«не ниже»: выпавшее меньше считается этим числом', () => {
  const r = rollD20({ min: 10 }, faces20([3]));
  assert.equal(r.kept, 10);
  assert.deepEqual(r.dice, [3], 'кубик показывает то, что выпало');
});

test('переброс единицы: один раз, берётся новое', () => {
  const r = rollD20({ reroll1: true }, faces20([1, 1]));
  assert.deepEqual(r.first, [1]);
  assert.deepEqual(r.dice, [1], 'вторая единица остаётся');
  assert.equal(rollD20({ reroll1: true }, faces20([1, 12])).kept, 12);
  assert.equal(rollD20({ adv: -1, reroll1: true }, faces20([1, 9, 14])).kept, 9, 'с помехой: 1 перебросили в 14, берём меньшее 9');
});

test('кости урона по плану: 2к6 + 4, минус кубик вычитается', () => {
  let i = 0;
  const seq = [2, 5, 0];
  const src = () => seq[i++];
  const r = rollPlan({ dice: [{ n: 2, d: 6 }, { n: -1, d: 4 }], k: 4 }, src);
  assert.deepEqual(r.rolls, [{ d: 6, v: 3, sign: 1 }, { d: 6, v: 6, sign: 1 }, { d: 4, v: 1, sign: -1 }]);
  assert.equal(r.total, 3 + 6 - 1 + 4);
});

test('честный кубик по умолчанию: к20 с преимуществом всегда 1–20', () => {
  for (let i = 0; i < 2000; i++) {
    const r = rollD20({ adv: 1 });
    assert.ok(r.kept >= 1 && r.kept <= 20 && r.kept === Math.max(...r.dice));
  }
});
