// @ts-check
// Робот смесей, полный обход: все подклассы на 1, 3, 5, 11 и 20 уровне, каждая книга «Не берём», 200 случайных столов.
// Долго, поэтому ночью; днём — когда правят сами правила стола (tools/test-day.js, NIGHT). То же руками: node tools/mix-walk.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spread } from '../../tools/mix-walk.js';
import { fresh } from './mix-walk-known.js';

// на GitHub у каждой четверти своя машина (tools/test-part.js, tools/test-day.js); вся работа — около 40 минут на четырёх ядрах
for (const part of [1, 2, 3, 4]) test(`полный обход столов, часть ${part} из 4`, { timeout: 40 * 60_000 }, async () => {
  const log = await spread([], [part, 4]);
  assert.ok(log.n.tables > 60 && log.n.heroes > 1000, JSON.stringify(log.n));
  assert.deepEqual(fresh(log), []);
});
