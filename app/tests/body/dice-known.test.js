// Кубик, который назвало правило, в приложении есть. «Колода чудес» бросает 1к22, «Колода иллюзий» 1к34, а «Поддерживающая магия»
// варвара 1к3: таких форм не было, и окно броска падало. Здесь перебираются все правила: новое число граней без кубика не пройдёт.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shapeFor } from '../../engine/body/dice/shapes.js';

const RULES = fileURLToPath(new URL('../../rules/', import.meta.url));

test('кубики: у каждого числа граней из правил есть форма', () => {
  /** @type {Map<number, string>} */ const seen = new Map();
  for (const f of /** @type {string[]} */ (readdirSync(RULES, { recursive: true })).filter((x) => x.endsWith('.js'))) {
    for (const m of readFileSync(join(RULES, f), 'utf8').matchAll(/['"`+-]\d+d(\d+)\b/g)) if (!seen.has(+m[1])) seen.set(+m[1], f);
  }
  for (const n of [3, 4, 6, 8, 10, 12, 20, 22, 34, 100]) assert.ok(seen.has(n), `в правилах не нашёлся к${n}: перебор сломан`);
  // к100 бросают двумя к10
  for (const [n, f] of seen) if (n !== 100) assert.doesNotThrow(() => shapeFor(n), `${f}: бросает к${n}, а кубика нет`);
});

for (const n of [22, 34]) {
  test(`к${n}: граней столько, сколько чисел, каждое стоит один раз и наверху то, что выпало`, () => {
    const s = shapeFor(n);
    assert.equal(s.faces.length, n);
    assert.deepEqual([...s.valueOfDown].sort((a, b) => a - b), Array.from({ length: n }, (_, i) => i + 1));
    for (let v = 1; v <= n; v++) {
      assert.equal(s.valueOfDown[s.downFor[v]], v);
      const up = s.labels.find((l) => l.face === s.faces[s.downFor[v]].opp);
      assert.equal(Number(up?.text), v, `на верхней грани ${up?.text}, а выпало ${v}`);
    }
    assert.equal(shapeFor(n), s, 'форма строится один раз');
  });
}
