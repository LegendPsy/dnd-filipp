// ЧАСТИ ЭФФЕКТОВ НЕ СПОРЯТ (engine/ui/live/parts/index.js): каждое дело нарисовано в одном месте и своим рисунком, у каждой
// части со сценами или материалами есть свой файл проверок. Браузер тут не нужен.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { SCENES } from '../../engine/ui/live/holds/index.js';
import { HOLDS, PARTS } from '../../engine/ui/live/parts/index.js';
import { PARTS as MAT_PARTS, PART_MATS } from '../../engine/ui/live/parts/mats.js';
import { PARTS as ROLL_PARTS, PART_BOOK, PART_FORMS } from '../../engine/ui/live/parts/rolls.js';
import { WAYS } from '../../engine/ui/live/ways.js';
import { MATS } from '../../engine/ui/live/glass-mats.js';
import { FORMS } from '../../engine/ui/roll-fx/forms.js';
import { OWN } from '../../engine/ui/live/panel-own.js';

/** Одно имя дважды. @param {string[]} l */
const twice = (l) => l.filter((x, i) => l.indexOf(x) !== i);
const keys = (/** @type {any[]} */ parts, /** @type {string} */ k) => parts.flatMap((p) => Object.keys(p[k] || {}));

test('одно дело нарисовано в одном месте', () => {
  assert.deepEqual(twice([...SCENES, ...Object.keys(WAYS), ...keys(PARTS, 'WAYS')]), [], 'сцены');
  assert.deepEqual(twice(keys(PARTS, 'HOLDS')), [], 'сцены с концентрацией в двух частях');
  assert.deepEqual(twice(keys(MAT_PARTS, 'MATS')), [], 'материалы в двух частях');
  assert.deepEqual(twice([...keys(ROLL_PARTS, 'FORMS'), ...Object.keys(FORMS)]), [], 'формы бросков');
  assert.deepEqual(twice(keys(ROLL_PARTS, 'BOOK')), [], 'рисунки бросков в двух частях');
  for (const [id, m] of Object.entries(PART_MATS)) assert.equal(MATS[id], m, `${id}: материал части перекрыт общим списком`);
  for (const [id, l] of Object.entries(PART_BOOK)) assert.ok(PART_FORMS[l[0]] || FORMS[l[0]], `${id}: нет формы ${l[0]}`);
});

/** Одно умение под двумя именами (у двух классов; нажато само и отмечено в окне заклинания): рисунок обязан быть одним. @type {Record<string, string>} */
const SAME = { 'mm-manifest-mind-cast': 'manifest-mind-cast', 'mm-transmuters-stone': 'transmuters-stone', 'paladin-harness-divine-power': 'harness-divine-power', 'cunning-artisan-ammo': 'cunning-artisan',
  // одна память, а выбирают порознь: навык и оружие с инструментом
  'astral-trance-tool': 'astral-trance-skill', 'astral-knowledge-tool': 'astral-knowledge-skill',
  // раса из новой книги умеет то же самое: сцена одна на оба издания (кроме фейского шага: в новой он идёт временем года, races3.js)
  ...Object.fromEntries(['blessing-of-the-raven-queen', 'radiant-soul', 'radiant-consumption', 'necrotic-shroud', 'hidden-step', 'shapechanger', 'beasthide-shifting', 'longtooth-shifting', 'swiftstride-shifting', 'wildhunt-shifting', 'swiftstride-step'].map((id) => [`${id}-2022`, id])) };

test('рисунок взаймы не берут: у каждого дела своя сцена', () => {
  const all = Object.assign({}, ...PARTS.map((p) => p.WAYS || {}));
  for (const [a, b] of Object.entries(SAME)) assert.equal(all[a][0], all[b][0], `${a}: то же умение нарисовано иначе`);
  const holds = Object.values(HOLDS), ways = PARTS.flatMap((p) => Object.entries(p.WAYS || {}).filter(([id]) => !SAME[id]).map(([, x]) => x[0]));
  assert.equal(new Set(holds).size, holds.length);
  assert.equal(new Set([...ways, ...Object.values(WAYS).map((x) => x[0])]).size, ways.length + Object.keys(WAYS).length);
  for (const id of keys(PARTS, 'WAYS')) assert.ok(OWN[id], `${id}: шторка сцену не видит`);
});

test('у каждой части свой файл проверок', () => {
  const dir = new URL('.', import.meta.url), tests = readdirSync(dir).filter((f) => /^live-part-.+\.test\.js$/.test(f)).map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
  for (const f of ['index', 'mats']) {
    const src = readFileSync(new URL(`../../engine/ui/live/parts/${f}.js`, import.meta.url), 'utf8');
    for (const [, path] of src.matchAll(/^import \* as \S+ from '([^']+)'/gm)) { const name = /** @type {string} */ (path.split('/').pop()); assert.ok(tests.includes(`/${name}'`), `${name}: нет tests/ui/live-part-….test.js`); }
  }
});
