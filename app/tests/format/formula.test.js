// Формулы правил: разбор, переменные, рост с ячейкой и уровнем, кубики для показа и среднее.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, evaluate, toDice, average, showDice, checkFormula, varsOf, hasDice, FormulaError } from '../../engine/format/formula.js';

test('считает числа и деление вниз, как в правилах', () => {
  assert.equal(evaluate('1 + 2 * 3', {}), 7);
  assert.equal(evaluate('(1 + 2) * 3', {}), 9);
  assert.equal(evaluate('7 / 2', {}), 3);
  assert.equal(evaluate('-7 / 2', {}), -4);
  assert.equal(evaluate('ceil(7 / 2)', {}), 3, 'ceil от уже целого деления');
  assert.equal(evaluate('max(1, mod.cha)', { 'mod.cha': -1 }), 1);
  assert.equal(evaluate('min(5, clvl)', { clvl: 9 }), 5);
  assert.equal(evaluate('abs(-3)', {}), 3);
});

test('step: ступени по уровню и ячейке', () => {
  const breath = 'step(lvl, 1:2, 6:3, 11:4, 16:5)';
  assert.deepEqual([1, 5, 6, 10, 11, 16, 20].map((lvl) => evaluate(breath, { lvl })), [2, 2, 3, 3, 4, 5, 5]);
  const cr = 'step(clvl, 2:0.25, 4:0.5, 8:1)';
  assert.deepEqual([1, 2, 3, 4, 8].map((clvl) => evaluate(cr, { clvl })), [0, 0.25, 0.25, 0.5, 1]);
  assert.deepEqual([2, 5, 6, 9, 18].map((clvl) => evaluate('max(1, clvl/3)', { clvl })), [1, 1, 2, 3, 6], 'Круг Луны');
  assert.deepEqual([3, 4, 5, 7, 9].map((slot) => evaluate('step(slot, 3:1, 5:2, 7:3, 9:4)', { slot })), [1, 1, 2, 3, 4], 'Призыв животных');
});

test('кубики с ростом: огненный шар, волшебная стрела, снаряд хаоса, заговоры', () => {
  assert.equal(showDice(toDice('(slot+5)d6', { slot: 3 })), '8к6');
  assert.equal(showDice(toDice('(slot+5)d6', { slot: 5 })), '10к6');
  assert.equal(evaluate('slot+2', { slot: 1 }), 3, 'дротиков на 1 круге');
  assert.equal(showDice(toDice('2d8 + (slot)d6', { slot: 1 })), '2к8 + 1к6');
  assert.equal(showDice(toDice('2d8 + (slot)d6', { slot: 3 })), '2к8 + 3к6');
  assert.equal(showDice(toDice('(tier)d10', { tier: 2 })), '2к10');
  assert.equal(showDice(toDice('1d6 + 4 + slot', { slot: 5 })), '1к6 + 9');
  assert.equal(showDice(toDice('1d(x.sup_die)', { 'x.sup_die': 10 })), '1к10');
  assert.equal(showDice(toDice('1d10 + clvl', { clvl: 5 })), '1к10 + 5');
});

test('«не меньше N»: max(N, кубики) — кубики те же, нижняя граница отдельно', () => {
  assert.deepEqual(toDice('max(1, 1d10 + mod.wis)', { 'mod.wis': 3 }), { dice: [{ n: 1, d: 10 }], k: 3, floor: 1 });
  assert.deepEqual(toDice('max(1d10 + mod.wis, 1)', { 'mod.wis': -1 }), { dice: [{ n: 1, d: 10 }], k: -1, floor: 1 });
  assert.deepEqual(toDice('max(pb, 2d4 - 1)', { pb: 3 }), { dice: [{ n: 2, d: 4 }], k: -1, floor: 3 });
  assert.equal(showDice(toDice('max(1, 1d10 + mod.wis)', { 'mod.wis': 3 })), '1к10 + 3');
  // без кубиков это обычное число, границы нет
  assert.deepEqual(toDice('max(1, mod.int)', { 'mod.int': -1 }), { dice: [], k: 1 });
  assert.deepEqual(toDice('1d10 + clvl', { clvl: 5 }), { dice: [{ n: 1, d: 10 }], k: 5 });
  // всё остальное с кубиками внутри функции ядро по-прежнему не бросает молча
  for (const f of ['max(1d4, 1d6)', '2 + max(1, 1d4)', 'max(1, 2, 1d6)', 'min(4, 1d6)', 'max(1, 1d4) + 1', 'floor(1d6 / 2)', 'max(1, max(2, 1d4))']) {
    assert.throws(() => toDice(f, {}), FormulaError, f);
  }
});

test('среднее по костям — как хиты в книге', () => {
  assert.equal(average('2d8 + 2', {}), 11);
  assert.equal(average('5d10 + 10', {}), 37);
  assert.equal(average('4d10 + 12', {}), 34);
  assert.equal(average('50 + 10 * (slot - 5)', { slot: 7 }), 70);
});

test('бросок честный: кубики бросает тот, кто передал roller', () => {
  /** @type {Array<[number, number]>} */
  const calls = [];
  const roller = (/** @type {number} */ n, /** @type {number} */ d) => {
    calls.push([n, d]);
    return n * d;
  };
  assert.equal(evaluate('2d6 + 3', {}, roller), 15);
  assert.deepEqual(calls, [[2, 6]]);
  assert.throws(() => evaluate('1d6', {}), FormulaError, 'без roller кубики нельзя');
  assert.equal(evaluate('(slot-1)d6', { slot: 1 }, roller), 0, 'ноль костей — ноль');
});

test('переменные и кубики видны без счёта', () => {
  assert.deepEqual([...varsOf(parse('max(1, mod.wis + clvl)'))].sort(), ['clvl', 'mod.wis']);
  assert.equal(hasDice(parse('(slot)d8')), true);
  assert.equal(hasDice(parse('13 + mod.dex')), false);
});

test('ошибки формул называются по-человечески', () => {
  assert.deepEqual(checkFormula('1d10 + clvl'), []);
  assert.ok(checkFormula('1d10 +')[0].includes('оборвалась'));
  assert.ok(checkFormula('foo + 1')[0].includes('«foo»'));
  assert.ok(checkFormula('pow(2, 3)').some((e) => e.includes('pow')));
  assert.ok(checkFormula('2 ** 3').length > 0);
  assert.throws(() => evaluate('x.missing + 1', {}), /x\.missing/);
  assert.throws(() => evaluate('1 / 0', {}), /ноль/);
});
