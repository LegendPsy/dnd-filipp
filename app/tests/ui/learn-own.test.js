// «Обучение»: игрок делает по-своему, вписывает другое число, берёт другой навык, зверя или ячейку, и урок идёт дальше с ним
// (Алексей 2026-12-26: «как будто у него только один сценарий есть… если человек уже что-то сделал, просто подкрепи это»).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { walkAll } from '../helpers/learn-walk.js';

test('уроки со своим путём проходятся до конца по-своему', { timeout: 600000 }, async () => {
  assert.deepEqual(await walkAll('phone', { width: 390, height: 780 }, true), []);
});
test('и на компьютере', { timeout: 600000 }, async () => {
  assert.deepEqual(await walkAll('desk', { width: 1280, height: 800 }, true), []);
});
