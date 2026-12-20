// Слова запасов живут в одном месте (2026-12-20, часть «одна общая плитка»).
//  — «осталось N из M» и «потрачено, вернётся после отдыха» пишет только engine/ui/res.js (leftOf, SPENT_WORDS);

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../../engine/ui/', import.meta.url).pathname;
/** @param {string} d @returns {string[]} */
const files = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? files(p) : p.endsWith('.js') ? [p] : []; });
const all = files(root).map((p) => ({ p: p.slice(root.length), s: readFileSync(p, 'utf8') }));

test('«осталось N из M» и «потрачено, вернётся после отдыха» только в res.js', () => {
  const bad = [];
  for (const { p, s } of all) {
    if (p === 'res.js') continue;
    s.split('\n').forEach((line, i) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) return; // комментарии
      if (/осталось \$\{[^}]*\} из \$\{/.test(line) || /потрачено, вернётся после отдыха/.test(line)) bad.push(`${p}:${i + 1}`);
    });
  }
  assert.deepEqual(bad, [], 'возьмите leftOf / SPENT_WORDS из res.js');
});
