// Выбор на день (repick.js): у каждого подкласса и каждого выбора есть имя, умение-хозяин с описанием и слова, когда сменить.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { dayPicks } from '../../engine/ui/repick.js';
import { hasDesc, srcRef } from '../../engine/ui/desc.js';
import { walk } from '../rules/helpers.js';

const bundle = rules2014(), rules = makeRules(bundle);

test('герои всех подклассов: выбор после отдыха назван по-русски и ведёт к описанию своего умения', () => {
  /** @type {Set<string>} */
  const bad = new Set(), seen = new Set();
  for (const cls of bundle.classes) for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
    walk(sub.id, bundle, (lvl, h) => {
      if (![3, 11, 20].includes(lvl)) return;
      const ctx = { hero: h, sheet: derive(h, rules), rules };
      for (const x of dayPicks(ctx)) {
        if (x.none && x.kind === 'pick') continue;
        seen.add(x.id);
        if (!x.src || !hasDesc(ctx, srcRef(ctx, x.src))) bad.add(`${sub.id}@${lvl} ${x.id}: нет описания хозяина ${JSON.stringify(x.src)}`);
        if (/undefined|[A-Za-z]/.test([x.n, ...x.names, x.when].join())) bad.add(`${sub.id}@${lvl} ${x.id}: ${x.n} ${x.names}`);
      }
    }, cls.id);
  }
  assert.deepEqual([...bad], []);
  for (const id of ['cosmic-omen', 'armor-model', 'fiendish-resilience', 'dedicated-weapon', 'bestial-soul', 'lunar-phase']) assert.ok(seen.has(id), `${id} нашёлся`);
});
