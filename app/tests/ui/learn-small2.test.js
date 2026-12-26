// «Обучение» на маленьком телефоне: каждый урок пройден касанием от начала до конца (helpers/learn-walk.js).
// Упала — на экране поменялось слово или место, о котором говорит урок: поправьте шаг в engine/ui/learn/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { walkAll } from '../helpers/learn-walk.js';

test('вторая половина: все уроки проходятся до конца на маленьком телефоне', { timeout: 600000 }, async () => {
  assert.deepEqual(await walkAll('phone', { width: 360, height: 640 }, false, '2/2'), []);
});
