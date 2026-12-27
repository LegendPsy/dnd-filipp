// У КАЖДОГО ЗВЕРЯ СВОЙ ЗНАК (Алексей 2026-12-27: «для каждого зверя, для каждого животного… сделаем свою»): появился в правилах
// новый зверь — ему нужна строка в engine/ui/live/star-kin.js. Браузер тут не нужен.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KIN_IDS, kinOf } from '../../engine/ui/live/star-kin.js';
import { GAITS } from '../../engine/ui/live/gaits.js';
import { LINES } from '../../engine/ui/live/star-lines.js';
import { rules2014 } from '../../rules/2014/index.js';

test('у каждого, кем можно стать, есть знак', () => {
  const nobody = rules2014().creatures.filter((/** @type {any} */ x) => x.cr != null && !kinOf(x.id)).map((/** @type {any} */ x) => x.id); assert.deepEqual(nobody, [], 'в этих существ превращаются, а знака нет: добавьте строку в star-kin.js');
});

test('у каждого зверя из правил есть знак', () => {
  const beasts = rules2014().creatures.filter((/** @type {any} */ x) => x.type === 'beast').map((/** @type {any} */ x) => x.id), none = beasts.filter((/** @type {string} */ id) => !kinOf(id));
  assert.ok(beasts.length > 150, `зверей нашлось ${beasts.length}`);
  assert.deepEqual(none, [], 'этим зверям нечем показаться: добавьте строку в star-kin.js');
});

test('знак нарисован, походка есть', () => {
  for (const id of KIN_IDS) { const k = /** @type {import('../../engine/ui/live/star-kin.js').Kin} */ (kinOf(id)); assert.ok(/** @type {any} */ (LINES)[k.sign], `${id}: нет знака ${k.sign}`); assert.ok(/** @type {any} */ (GAITS)[k.gait], `${id}: нет походки ${k.gait}`); }
});

test('двух одинаковых зверей нет', () => {
  const seen = new Map(), same = /** @type {string[]} */ ([]);
  for (const id of KIN_IDS) { const { n, ...k } = /** @type {any} */ (kinOf(id)), key = JSON.stringify([k, n || 1]); if (seen.has(key)) same.push(`${seen.get(key)} и ${id}`); seen.set(key, id); }
  assert.deepEqual(same, []);
});
