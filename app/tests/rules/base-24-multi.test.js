// @ts-check
// Второй класс на основе 2024: те же 156 пар, что у правил 2014 (tests/core/multiclass.test.js), по той же книге второго класса
// (tests/helpers/multi-book.js). По-новому одно: паладин и следопыт идут в общую таблицу ячеек половиной вверх и с 1 уровня.
// Пары поделены на две части: вместе они идут дольше минуты.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './late-classes.js';
import { makeTables } from '../../rules/table.js';
import { quick } from '../../rules/2014/create/quick.js';
import { creator } from '../../engine/create/create.js';
import { leveler } from '../../engine/create/levelup.js';
import { CLS, multiBook } from '../helpers/multi-book.js';

const R = makeTables().of({ edition: '2024', house: { opt: { multi: true } } }), C = creator(R, { quick }), L = leveler(R);
const against = multiBook({ R, L, C, edition: '2024', late: true });
const byCls = (/** @type {string} */ c) => [...R.subclasses.values()].filter((/** @type {any} */ s) => s.cls === c && !s.archive).map((s) => s.id);

for (const half of [0, 1]) test(`все пары классов на основе 2024, часть ${half + 1} из 2`, () => {
  const SPLIT = [[1, 1], [2, 2], [3, 3], [2, 5], [5, 2], [3, 4], [5, 5]];
  const bad = [];
  let i = 0;
  for (const a of CLS) for (const b of CLS) {
    if (a === b) continue;
    const [x, y] = SPLIT[i % SPLIT.length], sa = byCls(a), sb = byCls(b);
    if (i % 2 === half) bad.push(...against([[sa[i % sa.length], x], [sb[(i * 7 + 3) % sb.length], y]]));
    i++;
  }
  assert.equal(i, 156);
  assert.deepEqual(bad, []);
});

test('паладин и следопыт: половина вверх; третьи заклинатели по-прежнему вниз', () => {
  // паладин 3 и следопыт 3: 2 + 2 = 4 уровень таблицы (в правилах 2014 было 1 + 1 = 2)
  assert.deepEqual(against([['oath-of-devotion', 3], ['hunter', 3]]), []);
  assert.deepEqual(against([['oath-of-devotion', 1], ['school-of-evocation', 1]]), []);
  assert.deepEqual(against([['eldritch-knight', 5], ['oath-of-devotion', 1]]), []);
});
