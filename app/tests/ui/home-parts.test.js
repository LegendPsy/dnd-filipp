// Главная без браузера: строка «уровень · класс», названия классов как в правилах.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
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
  assert.equal(heroLine({ build: { lv: [{ cls: 'cleric' }, { cls: 'cleric' }, { cls: 'fighter' }] } }), '3 уровень · Жрец\u00a02, Воин\u00a01');
  assert.equal(heroLine({}), '');
  assert.equal(heroLine(null), '');
});

test('названия классов главной совпадают с правилами', () => {
  const rules = rules2014();
  const real = Object.fromEntries(rules.classes.map((/** @type {any} */ c) => [c.id, c.n]));
  assert.deepEqual(CLASS_N, real);
});

test('главная лёгкая: не тянет за собой лист, броски и эффекты', () => {
  // иначе меню ждёт, пока телефон прочитает девять мегабайт кода, которые ему не нужны. Упало: возьми нужное из маленького файла
  // (dom.js, buttons.js, rows.js), а не из вкладок листа.
  const APP = fileURLToPath(new URL('../../', import.meta.url)), start = resolve(APP, 'engine/ui/home.js'), seen = new Set([start]), queue = [start];
  let size = 0;
  for (let f = queue.shift(); f; f = queue.shift()) {
    const code = readFileSync(f, 'utf8');
    size += code.length;
    for (const m of code.matchAll(/^\s*(?:import|export)[^;'"]*?(?:from\s*)?['"](\.[^'"]+\.js)['"]/gm)) {
      const to = resolve(dirname(f), m[1]);
      if (!seen.has(to)) { seen.add(to); queue.push(to); }
    }
  }
  const files = [...seen].map((f) => relative(APP, f).replace(/\\/g, '/'));
  assert.deepEqual(files.filter((f) => /engine\/(ui\/(tabs|live|roll-fx)|core|body)\//.test(f) && !/(live\/parts\/trace|body\/gl\/pics)\.js$/.test(f)), []);
  assert.ok(size < 400_000, `главная весит ${Math.round(size / 1024)} КБ`);
});

test('у каждого класса в камне главной своя стихия', async () => {
  const { LIFE } = await import('../../engine/ui/home/gem.js');
  assert.deepEqual(Object.keys(LIFE).sort(), Object.keys(CLASS_N).sort());
});
