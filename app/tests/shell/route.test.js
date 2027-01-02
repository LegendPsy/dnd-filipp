// Адрес приложения: к ссылке из переписки прилипают знаки, код партии пишут с чёрточкой (находки СД-13, ПТ-2).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readRoute } from '../../engine/shell/route.js';

const at = (/** @type {string} */ search) => readRoute({ search });
const ID = '0123456789abcdef0123456789abcdef';

test('СД-13: лишний знак вокруг кода героя отброшен', () => {
  for (const x of ['', '%C2%BB', '.', ',', ')', '%20', '!%0A']) assert.equal(at(`?h=${ID}${x}`).heroId, ID, x);
  assert.equal(at('?h=%C2%AB' + ID + '%C2%BB').heroId, ID);
  assert.equal(at('?h=h-1_a').heroId, 'h-1_a');
  for (const x of ['', '%3C%3E', 'a%20b', 'a/b', 'x'.repeat(65)]) assert.equal(at('?h=' + x).heroId, null, x);
});

test('ПТ-2: код партии в ссылке понимается так же, как в поле', () => {
  for (const x of ['9H88SW', '9H8-8SW', '9h8-8sw', '9H88SW.', '%C2%AB9H8%208SW%C2%BB', '9Н8-8SW']) assert.equal(at('?party=' + x).party, '9H88SW', x);
  for (const x of ['', '9H8', '9H88SW7', '0O1IL2']) assert.equal(at('?party=' + x).party, null, x);
});
