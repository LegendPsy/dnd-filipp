// ПОЛОВИНА РАБОТАЕТ САМА, А КНОПКА НАЗВАНА ИНАЧЕ (ОЩ-54, «Боевой заклинатель»; задача 2027-01-02: держать это для всех записей).
// Игрок ищет умение по имени. Если под этим именем нет ни кнопки, ни строки в «Особенностях», о пассивной части узнать негде.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { derive } from '../../engine/core/derive.js';
import { magicOf } from '../../engine/ui/magic.js';
import { appRows } from '../../tools/ledger/app.js';
import { B, R, heroes } from '../helpers/promise-twin.js';

/** Видно числом на листе: владения, языки, характеристики, размер («Скорость»); слова say — в своей минуте. */
const NUM = /^(prof|exp|ab\.|lang\.|skill\.(prof|exp)|tool\.(prof|exp)|save\.prof|monk\.weapon|atk\.magic|say\.|size$)/;

test('умение с пассивной половиной видно под своим именем: кнопкой или в «Особенностях»', () => {
  const done = new Set(), lost = new Set();
  let n = 0;
  for (const row of appRows(B)) {
    const root = row.sec === 'subclasses' ? row.key.split('/')[0] : row.key;
    if (!['subclasses', 'races', 'feats', 'options'].includes(row.sec) || done.has(root)) continue;
    done.add(root);
    for (const hero of heroes(row)) {
      const s = /** @type {any} */ (derive(hero, R)), shown = new Set(magicOf({ sheet: s, rules: R, hero, ui: {} }).feats.map((/** @type {any} */ f) => f.id));
      for (const f of s.feats) {
        const works = [...s.changes.all, ...s.changes.hints].some((/** @type {any} */ e) => e.src?.id === f.id && !NUM.test(e.k));
        if (!works) continue;
        n++;
        if (!shown.has(f.id) && !s.acts.some((/** @type {any} */ a) => a.src?.id === f.id && String(a.n || f.n).startsWith(f.n))) lost.add(`${row.key}: «${f.n}» (${f.id})`);
      }
    }
  }
  assert.ok(n > 3000, `умений с пассивной частью ${n}: обход что-то потерял`);
  assert.deepEqual([...lost], []);
});
