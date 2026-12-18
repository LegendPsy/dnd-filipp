// Главная без браузера: код героя из ссылки или набранного кода, строка «уровень · класс», названия классов как в правилах.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codeFrom, heroLine, CLASS_N } from '../../engine/ui/home.js';
import { rules2014 } from '../../rules/2014/index.js';
import { codeGroups, saveWords } from '../../engine/ui/tabs/top.js';

const ID = '0123456789abcdef0123456789abcdef';

test('код героя: ссылка целиком, код с пробелами и чёрточками, заглавные буквы', () => {
  assert.equal(codeFrom(`https://legendpsy.github.io/dnd-filipp/app/?h=${ID}`), ID);
  assert.equal(codeFrom(`  Вот герой: https://x.y/app/?h=${ID.toUpperCase()}  `), ID);
  assert.equal(codeFrom(codeGroups(ID)), ID);
  assert.equal(codeFrom('0123-4567-89AB-CDEF-0123-4567-89ab-cdef'), ID);
  assert.equal(codeFrom(ID.slice(0, 31)), null, 'не хватает знака');
  assert.equal(codeFrom(ID + '0'), null, 'лишний знак');
  assert.equal(codeFrom('привет'), null);
  assert.equal(codeFrom(''), null);
});

test('код группами по четыре знака', () => {
  assert.equal(codeGroups(ID), '0123 4567 89ab cdef 0123 4567 89ab cdef');
});

test('слова о сохранении для всех трёх случаев', () => {
  for (const st of /** @type {const} */ (['same', 'waiting', 'none'])) assert.ok(saveWords(st).length > 20);
  assert.match(saveWords('same'), /на сервере/);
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
