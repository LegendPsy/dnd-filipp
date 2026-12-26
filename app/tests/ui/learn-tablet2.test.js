// «Обучение» на планшете: каждый урок пройден касанием от начала до конца (helpers/learn-walk.js).
// Упала — на экране поменялось слово или место, о котором говорит урок: поправьте шаг в engine/ui/learn/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { walkAll } from '../helpers/learn-walk.js';

test('вторая половина: все уроки проходятся до конца на планшете', { timeout: 600000 }, async () => {
  assert.deepEqual(await walkAll('tab', { width: 1024, height: 768 }, false, '2/2'), []);
});
