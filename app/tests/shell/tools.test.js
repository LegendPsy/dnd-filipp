// Инструменты каркаса: штамп версии и проверка «один PR — один мир».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { APP_DIR, listAppFiles, fileHash, onDemand, versionOf } from '../../tools/files.js';
import { build } from '../../tools/stamp.js';
import { checkMix } from '../../tools/guard-pr.js';
import { allTests, split, jobs, docsOnly, SLICES, REST, LIVE } from '../../tools/test-part.js';

test('на телефон не уходят проверки, инструменты, описания и исходник sw', () => {
  const files = listAppFiles();
  assert.ok(files.includes('index.html'));
  assert.ok(files.includes('engine/shell/boot.js'));
  const leaked = files.filter((p) =>
    /^(tests|tools|node_modules)\/|\.md$|^package|^tsconfig|\.d\.ts$|sw-src\.js$|\.git(keep|ignore)$/.test(p)
  );
  assert.deepEqual(leaked, []);
});

test('скины, кроме «Огранки», заранее на телефон не качаются, но сервис-воркер о них знает', () => {
  const res = build(), sw = res.outputs['sw.js'];
  /** @param {string} name @returns {string[]} */
  const list = (name) => Object.keys(JSON.parse(sw.match(new RegExp(`const ${name} = (\\{[^}]*\\});`))?.[1] || '{}'));
  const always = list('FILES'), later = list('LATER');
  for (const p of ['skins/base/skin.css', 'skins/cut/skin.css', 'engine/ui/skin.js']) assert.ok(always.includes(p), p);
  for (const p of ['skins/wizard/skin.css', 'skins/wizard/img/shield.webp', 'skins/classes/fonts/old-standard-tt-700-cy.woff2']) assert.ok(later.includes(p), p);
  assert.deepEqual(always.filter(onDemand), []);
  assert.deepEqual([...always, ...later].sort(), Object.keys(res.files).sort());
});

test('каждый файл из штампа есть, у каждого файла есть отпечаток', () => {
  const res = build();
  const listed = Object.keys(res.files).sort();
  const onDisk = listAppFiles().filter((p) => p !== 'sw.js').sort();
  assert.deepEqual(listed, onDisk);
  for (const h of Object.values(res.files)) assert.match(h, /^[0-9a-f]{16}$/);
});

test('версия зависит от содержимого файлов, а не от порядка', () => {
  const a = { 'a.js': fileHash('1'), 'b.js': fileHash('2') };
  const b = { 'b.js': fileHash('2'), 'a.js': fileHash('1') };
  assert.equal(versionOf(a), versionOf(b));
  assert.notEqual(versionOf(a), versionOf({ ...a, 'b.js': fileHash('3') }));
});

test('имя файла кириллицей или с пробелом не пройдёт штамп', () => {
  const dir = mkdtempSync(join(tmpdir(), 'app-stamp-'));
  try {
    mkdirSync(join(dir, 'engine/shell'), { recursive: true });
    cpSync(join(APP_DIR, 'engine/shell/sw-src.js'), join(dir, 'engine/shell/sw-src.js'));
    writeFileSync(join(dir, 'index.html'), '<!doctype html>');
    assert.doesNotThrow(() => build(dir));
    writeFileSync(join(dir, 'картинка.png'), 'x');
    assert.throws(() => build(dir), /латиницей/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('один PR — один мир', () => {
  assert.equal(checkMix(['app/index.html', '.github/workflows/app.yml']).ok, true);
  assert.equal(checkMix(['sheet/index.html', 'aradia/index.html']).ok, true);
  const mixed = checkMix(['app/index.html', 'sheet/index.html']);
  assert.equal(mixed.ok, false);
  assert.deepEqual(mixed.old, ['sheet/index.html']);
  assert.equal(checkMix(['app/x.js', 'README.md']).ok, false);
});

test('правка исходника сервис-воркера меняет версию', () => {
  const dir = mkdtempSync(join(tmpdir(), 'app-stamp-'));
  try {
    mkdirSync(join(dir, 'engine/shell'), { recursive: true });
    cpSync(join(APP_DIR, 'engine/shell/sw-src.js'), join(dir, 'engine/shell/sw-src.js'));
    writeFileSync(join(dir, 'index.html'), '<!doctype html>');
    const v1 = build(dir).version;
    writeFileSync(join(dir, 'engine/shell/sw-src.js'), '// другое\n', { flag: 'a' });
    assert.notEqual(build(dir).version, v1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('части проверок для GitHub: каждый файл проверок ровно в одной части, новый файл сам идёт в «rest»', () => {
  const all = allTests();
  const parts = split();
  const flat = Object.values(parts).flat();
  assert.deepEqual([...flat].sort(), all, 'файлы частей не совпали со всеми файлами проверок');
  assert.equal(new Set(flat).size, flat.length, 'файл попал в две части');
  for (const [name, files] of Object.entries(parts)) assert.ok(files.length > 0, `часть «${name}» пустая`);
  // новый файл, не названный в частях, не теряется
  const dir = mkdtempSync(join(tmpdir(), 'parts-'));
  try {
    cpSync(join(APP_DIR, 'tests'), join(dir, 'tests'), { recursive: true, filter: (p) => !p.includes('/out') });
    writeFileSync(join(dir, 'tests', 'body', 'new-thing.test.js'), '');
    assert.ok(split(dir)[REST].includes('tests/body/new-thing.test.js'));
    writeFileSync(join(dir, 'tests/ui/live-part-new.test.js'), '');
    assert.ok(split(dir)[LIVE].includes('tests/ui/live-part-new.test.js'));
    assert.ok(!split(dir)[REST].includes('tests/ui/live-part-new.test.js'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('машины GitHub: ни один файл и ни одна проверка не теряются при делении', () => {
  const all = jobs();
  assert.deepEqual([...new Set(Object.values(all).flatMap((j) => j.files))].sort(), allTests());
  for (const [name, { files }] of Object.entries(all)) assert.ok(files.length > 0, `часть «${name}» пустая`);
  for (const [name, { file, patterns }] of Object.entries(SLICES)) {
    // последняя машина части пропускает ровно то, что взяли остальные
    const last = all[`${name}-${patterns.length + 1}`];
    assert.deepEqual(last.filter, patterns.map((re) => `--test-skip-pattern=${re}`));
    patterns.forEach((re, i) => assert.deepEqual(all[`${name}-${i + 1}`], { files: [file], filter: [`--test-name-pattern=${re}`] }));
  }
});

test('лёгкий прогон только для документов', () => {
  assert.equal(docsOnly(['app/docs/README.md', 'app/README.md']), true);
  for (const p of ['app/index.html', 'app/tests/sources/x.md', 'README.md', '.github/workflows/app.yml']) assert.equal(docsOnly(['app/docs/a.md', p]), false, p);
  assert.equal(docsOnly([]), false);
});
