// Что тратит умение — одно место в ядре (gather.js spendsOf), его читают плитка и кнопка «Использовать»
// (Алексей 2026-12-20: «тратит ячейку заклинания, а на кнопке этого нет»).
//  — у каждого умения правил каждая запись цены (pay) понятна spendsOf: появился новый вид цены, которого
//    spendsOf не знает, — проверка красная, и плитка не останется без знака траты молча;
//  — «Ячейка в единицы чародейства» тратит ячейку, «Единицы чародейства в ячейку» — единицы.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { spendsOf } from '../../engine/core/gather.js';

const rules = makeRules(rules2014());
/** Виды цены, которые знает ядро (actions.js pay). */
const KNOWN = ['res', 'slot', 'hd', 'charges', 'hp', 'item', 'gp'];

test('каждая запись цены каждого умения правил понятна spendsOf', () => {
  let n = 0;
  /** @type {string[]} */
  const bad = [];
  for (const [id, rec] of /** @type {Map<string, any>} */ (rules.acts)) {
    const a = rec.a;
    for (const list of [a.pay, a.payAlt]) {
      if (!list?.length) continue;
      n += list.length;
      for (const p of list) if (!KNOWN.some((k) => p[k] !== undefined)) bad.push(`${id}: ${JSON.stringify(p)}`);
      const got = spendsOf({ res: {}, slots: [], charges: {} }, rules, { id, pay: list }).filter((s) => s.k !== 'use');
      // вещь заряды получает (сменили ячейку, снарядили магазин): это не трата, и знака траты на плитке нет
      const paid = list.filter((/** @type {any} */ p) => !(p.charges !== undefined && p.gain));
      if (got.length !== paid.length) bad.push(`${id}: трат в цене ${paid.length}, понято ${got.length}`);
    }
  }
  assert.ok(n > 60, `умений с ценой в правилах много (${n})`);
  assert.deepEqual(bad, []);
});

test('гибкое колдовство: ячейка в единицы тратит ячейку, единицы в ячейку тратят единицы', () => {
  const sh = { res: { 'sorcery-points': { left: 3, max: 3 } }, slots: [{ lvl: 1, left: 0, max: 4 }, { lvl: 2, left: 1, max: 2 }], charges: {} };
  assert.deepEqual(spendsOf(sh, rules, { id: 'slot-to-points' }), [{ k: 'slot', min: 1, ok: true }]);
  assert.deepEqual(spendsOf({ ...sh, slots: [{ lvl: 1, left: 0, max: 4 }] }, rules, { id: 'slot-to-points' }), [{ k: 'slot', min: 1, ok: false }]);
  const back = spendsOf(sh, rules, { id: 'points-to-slot' });
  assert.equal(back[0].k, 'res');
  assert.equal(/** @type {any} */ (back[0]).id, 'sorcery-points');
});

test('свой счётчик использований (не цена) — отдельной тратой', () => {
  const sh = { res: { rage: { left: 2, max: 3 } }, slots: [], charges: {} };
  assert.deepEqual(spendsOf(sh, rules, { id: 'no-such', res: 'rage' }), [{ k: 'use', id: 'rage', r: sh.res.rage }]);
});
