// Заклинания черт «Затронутый феями» и похожих (TCE, FTD, SCC, DL, BGG): раз до отдыха бесплатно, и по книге
// их можно накладывать ячейками героя (You can also cast these spells using spell slots you have).
// Раньше Приказ из «Затронутого феями» накладывался только бесплатным разом (Алексей 2026-12-15).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { WIZ20 } from '../../samples/wiz20.js';

const rules = rules2014();
/** @param {any} hero @param {any} cmd */
const run = (hero, cmd) => apply(hero, cmd, rules, { src: () => 0 });

test('Приказ из «Затронутого феями»: бесплатный раз, потом ячейкой', () => {
  const h0 = structuredClone(WIZ20);
  const s0 = derive(h0, rules);
  const cmd = s0.spells.find((/** @type {any} */ x) => x.id === 'command');
  assert.ok(cmd?.slots, 'у Приказа из черты отметка «можно и ячейками»');
  // без выбора — сначала бесплатный раз
  const r1 = run(h0, { t: 'cast', spell: 'command' });
  assert.equal(r1.no, undefined, r1.no?.n);
  const s1 = derive(r1.hero, rules);
  assert.equal(s1.res.command.left, 0, 'бесплатный раз потрачен');
  assert.equal(s1.slots[0].left, s0.slots[0].left, 'ячейка не тронута');
  // ячейкой II круга
  const r2 = run(r1.hero, { t: 'cast', spell: 'command', slot: 2 });
  assert.equal(r2.no, undefined, r2.no?.n);
  assert.equal(derive(r2.hero, rules).slots[1].left, s0.slots[1].left - 1, 'ушла ячейка II круга');
});

test('заклинание расы без отметки — по-прежнему только бесплатно', () => {
  const rules0 = rules;
  const magic = [...rules0.feats].find((/** @type {any} */ f) => f.id === 'magic-initiate');
  const s = JSON.stringify(magic || {});
  assert.ok(!s.includes('"slots":true'), '«Посвящённый в магию» 2014 ячейками не накладывается');
});
