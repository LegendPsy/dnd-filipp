// @ts-check
// Робот смесей, полный обход: все подклассы на 1, 3, 5, 11 и 20 уровне, каждая книга «Не берём», 200 случайных столов.
// Долго, поэтому ночью; днём — когда правят сами правила стола (tools/test-day.js, NIGHT). То же руками: node tools/mix-walk.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spread } from '../../tools/mix-walk.js';
import { fresh } from './mix-walk-known.js';

// на GitHub у каждой половины своя машина (tools/test-part.js, tools/test-day.js); вся работа — 15 минут на четырёх ядрах
for (const half of [1, 2]) test(`полный обход столов, часть ${half} из 2`, { timeout: 40 * 60_000 }, async () => {
  const log = await spread([], [half, 2]);
  assert.ok(log.n.tables > 120 && log.n.heroes > 1500, JSON.stringify(log.n));
  assert.deepEqual(fresh(log), []);
});
