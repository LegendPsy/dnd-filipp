// Экран никогда не показывает внутреннее слово (Алексей 2026-12-14: «tides-of-chaos · осталось roll»).
// У каждого действия, запаса, умения, заклинания, вещи и существа есть русское имя без латиницы,
// а каждый срок эффекта из правил читается словами. Новое без имени или с новым словом срока — проверка падает.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { span } from '../../engine/ui/words.js';

const rules = makeRules(rules2014());
const LAT = /[A-Za-z]/;
/** @param {any} n */
// римские цифры и буква в кавычках по книге («Перстень-печатка с буквой «J»») — не внутренние слова
const badName = (n) => typeof n !== 'string' || !n.trim() || LAT.test(n.replace(/\b[IVXLC]+\b/g, '').replace(/«[A-Z]»/g, ''));

test('у каждого действия и запаса есть русское имя (своё или умения/вещи/заклинания-хозяина)', () => {
  const bad = [];
  for (const [id, { a }] of rules.acts) if (badName(a.n)) bad.push(`действие ${id}: «${a.n}»`);
  for (const [id, { r }] of rules.resources) if (r.n !== undefined && badName(r.n)) bad.push(`запас ${id}: «${r.n}»`);
  assert.deepEqual(bad, []);
});

test('у умений, заклинаний, вещей, существ имена без латиницы', () => {
  const bad = [];
  for (const kind of ['classes', 'subclasses', 'races', 'backgrounds', 'feats', 'spells', 'items', 'creatures', 'conditions']) {
    for (const [id, x] of /** @type {Map<string, any>} */ (/** @type {any} */ (rules)[kind])) if (badName(x.n)) bad.push(`${kind} ${id}: «${x.n}»`);
  }
  for (const [id, { f }] of rules.features) if (f.n !== undefined && badName(f.n)) bad.push(`умение ${id}: «${f.n}»`);
  assert.deepEqual(bad, []);
});

test('каждый срок эффекта читается словами', () => {
  const durs = new Set();
  for (const [, { a }] of rules.acts) if (a.eff?.dur) durs.add(a.eff.dur);
  for (const [, s] of rules.spells) { if (s.eff?.dur) durs.add(s.eff.dur); if (s.dur) durs.add(s.dur); }
  durs.add('roll');
  const bad = [...durs].filter((d) => LAT.test(span(String(d)))).map((d) => `${d} → ${span(String(d))}`);
  assert.deepEqual(bad, []);
});
