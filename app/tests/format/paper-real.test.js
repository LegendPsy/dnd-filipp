// Бумажные правила не должны подменять настоящие (2026-12-20): заклинание, состояние или существо, которое есть в rules/2014,
// в бумажном наборе — та же самая запись. Иначе механика проверяется на копии, а в приложении работает другая.

import test from 'node:test';
import assert from 'node:assert/strict';
import { paperRules } from './paper/rules.js';
import { rules2014 } from '../../rules/2014/index.js';

test('заклинания, состояния и существа бумажного набора — настоящие записи', () => {
  const paper = paperRules();
  const real = rules2014();
  for (const k of /** @type {const} */ (['spells', 'conditions', 'creatures'])) {
    for (const x of paper[k]) {
      const y = real[k].find((/** @type {any} */ z) => z.id === x.id);
      if (y) assert.deepEqual(x, y, `${k}: ${x.id} подменён бумажной копией`);
    }
  }
});
