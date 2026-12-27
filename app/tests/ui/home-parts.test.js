// Главная без браузера: строка «уровень · класс», названия классов как в правилах.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heroLine, CLASS_N } from '../../engine/ui/hero-words.js';
import { rules2014 } from '../../rules/2014/index.js';
import { saveWords } from '../../engine/ui/settings.js';

test('слова о сохранении для всех трёх случаев', () => {
  for (const st of /** @type {const} */ (['same', 'waiting', 'none'])) assert.ok(saveWords(st).length > 20);
  assert.match(saveWords('same'), /войдите через Google/);
  assert.match(saveWords('same', true, undefined, undefined, true), /в вашем аккаунте/);
  for (const own of /** @type {const} */ (['sign', 'other', 'left'])) assert.match(saveWords('refused', true, undefined, own), /^Сохранено на этом устройстве/);
  assert.match(saveWords('waiting'), /интернет/);
});

test('строка героя: уровень и класс, при нескольких классах уровни каждого', () => {
  assert.equal(heroLine({ build: { lv: [{ cls: 'barbarian' }, { cls: 'barbarian' }, { cls: 'barbarian' }] } }), '3 уровень · Варвар');
  assert.equal(heroLine({ build: { lv: [{ cls: 'cleric' }, { cls: 'cleric' }, { cls: 'fighter' }] } }), '3 уровень · Жрец 2, Воин 1');
  assert.equal(heroLine({}), '');
  assert.equal(heroLine(null), '');
});

test('названия классов главной совпадают с правилами', () => {
  const rules = rules2014();
  const real = Object.fromEntries(rules.classes.map((/** @type {any} */ c) => [c.id, c.n]));
  assert.deepEqual(CLASS_N, real);
});
