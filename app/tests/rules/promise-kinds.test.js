// У каждого вида прибавки есть место, где игрок о нём узнаёт (просьба Алексея 2026-12-28 о пассивных обещаниях).
// Сам список — tests/helpers/promise-kinds.js. Новый вид без строки сюда не пройдёт.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MODS } from '../../engine/format/dict.js';
import { KINDS } from '../helpers/promise-kinds.js';

const engine = new URL('../../engine/', import.meta.url);

test('у каждого вида прибавки сказано, где его видно, и ни один не назван дважды', () => {
  const all = MODS.map(([k]) => k), told = KINDS.flatMap(([k]) => k);
  assert.deepEqual(all.filter((k) => !told.includes(k)), [], 'новый вид: впишите в tests/helpers/promise-kinds.js, какое окно его показывает');
  assert.deepEqual(told.filter((k) => !all.includes(k)), [], 'в списке вид, которого в словаре больше нет');
  assert.deepEqual(told.filter((k, i) => told.indexOf(k) !== i), [], 'вид назван дважды');
});

test('место, названное в списке, вид и правда читает', () => {
  const lost = KINDS.filter(([, , file, word]) => file && !(fs.existsSync(new URL(file, engine)) && word && fs.readFileSync(new URL(file, engine), 'utf8').includes(word)));
  assert.deepEqual(lost.map(([k, where, file, word]) => `${k[0]}: «${where}» — в ${file} нет «${word}»`), []);
});

test('видов без своего места больше не становится', () => {
  assert.deepEqual(KINDS.filter(([, , file]) => file === null).flatMap(([k]) => k), ['cast.somatic.full', 'cast.opportunity']);
});
