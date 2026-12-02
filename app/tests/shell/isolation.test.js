// Приложение не привязано к старым листам: не ссылается на их папки,
// не импортирует ничего снаружи app/, ключи хранилищ только со своей приставкой.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { APP_DIR } from '../../tools/files.js';

/** Все наши исходники в app/ (без node_modules). */
function sources() {
  /** @type {string[]} */
  const out = [];
  /** @param {string} d */
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      if (name === 'node_modules' || name === 'out' || name.startsWith('.')) continue;
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(js|html|css|webmanifest|json)$/.test(name) && !/^package(-lock)?\.json$/.test(name)) out.push(full);
    }
  };
  walk(APP_DIR);
  return out;
}

const OLD = /(?:\.\.\/)+(?:sheet|aradia|maks|players|levels|book|items|dosie-[0-9a-f]+|assets|audio|img)\/|dnd-filipp\/(?:sheet|aradia|maks)\b/;
const SELF = new Set([join(APP_DIR, 'tests', 'shell', 'isolation.test.js')]);

test('нет ссылок на папки старого сайта и старых листов', () => {
  const bad = [];
  for (const f of sources()) {
    if (SELF.has(f)) continue;
    const text = readFileSync(f, 'utf8');
    const m = text.match(OLD);
    if (m) bad.push(`${relative(APP_DIR, f)}: «${m[0]}»`);
  }
  assert.deepEqual(bad, []);
});

test('модули импортируют только файлы внутри app/', () => {
  const bad = [];
  const IMPORT = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|^\s*import\s*['"]([^'"]+)['"]/gm;
  for (const f of sources()) {
    if (!f.endsWith('.js')) continue;
    const text = readFileSync(f, 'utf8');
    for (const m of text.matchAll(IMPORT)) {
      const spec = m[1] || m[2] || m[3];
      if (!spec.startsWith('.')) continue; // пакеты (node:…, playwright) только в tools/ и tests/
      const target = resolve(dirname(f), spec);
      if (!(target + sep).startsWith(APP_DIR + sep)) bad.push(`${relative(APP_DIR, f)} → ${spec}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('код приложения не импортирует пакеты (работает без сборщика)', () => {
  const bad = [];
  for (const f of sources()) {
    const rel = relative(APP_DIR, f).split(sep).join('/');
    if (!rel.endsWith('.js') || rel.startsWith('tools/') || rel.startsWith('tests/')) continue;
    const text = readFileSync(f, 'utf8');
    // только настоящие import/export в начале строки: слово from внутри строк кода (path + '.from') — не импорт
    const PKG = /^\s*(?:import|export)\b[^;'"]*?\bfrom\s*['"]([^'"./][^'"]*)['"]|\bimport\(\s*['"]([^'"./][^'"]*)['"]\s*\)|^\s*import\s*['"]([^'"./][^'"]*)['"]/gm;
    for (const m of text.matchAll(PKG)) bad.push(`${rel} → ${m[1] || m[2] || m[3]}`);
  }
  assert.deepEqual(bad, []);
});

test('ключи localStorage/sessionStorage и хранилищ только с приставкой app-', () => {
  const bad = [];
  const KEY = /(?:localStorage|sessionStorage)\.(?:getItem|setItem|removeItem)\(\s*(['"`])([^'"`]*)\1|caches\.open\(\s*(['"`])([^'"`]*)\3/g;
  for (const f of sources()) {
    const rel = relative(APP_DIR, f).split(sep).join('/');
    if (!rel.endsWith('.js') || rel.startsWith('tests/') || rel.startsWith('tools/')) continue;
    for (const m of readFileSync(f, 'utf8').matchAll(KEY)) {
      const key = m[2] ?? m[4];
      if (!key.startsWith('app-')) bad.push(`${rel}: «${key}»`);
    }
  }
  assert.deepEqual(bad, []);
});
