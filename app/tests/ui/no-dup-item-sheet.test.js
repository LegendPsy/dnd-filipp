// Окно вещи одно (2026-12-20, часть «одна общая плитка»): itemSheet определён один раз, в engine/ui/tabs/bag.js.
// Окно класса доспеха открывает его же с режимом { ac } (надеть, взять щит, настроиться).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../../engine/ui/', import.meta.url).pathname;
/** @param {string} d @returns {string[]} */
const files = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? files(p) : p.endsWith('.js') ? [p] : []; });

test('окно вещи одно: itemSheet определён один раз', () => {
  const defs = files(root).filter((p) => /function itemSheet\s*\(/.test(readFileSync(p, 'utf8'))).map((p) => p.slice(root.length));
  assert.deepEqual(defs, ['tabs/bag.js']);
});
