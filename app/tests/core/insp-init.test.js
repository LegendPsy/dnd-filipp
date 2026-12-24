// Инициативу перебросили вдохновением сразу после броска: в бою стоит новое число, а не прежнее.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { journal, play } from '../../engine/core/journal.js';
import { SORC5 } from '../../samples/sorc5.js';

const rules = makeRules(rules2014());

test('переброс инициативы меняет инициативу в бою', () => {
  const hero = /** @type {any} */ (structuredClone(SORC5));
  hero.house.rules.insp_any = true;
  hero.state = { ...hero.state, insp: 1 };
  let j = journal(hero);
  const go = (/** @type {any} */ cmd, /** @type {number} */ v) => { const r = play(j, cmd, rules, { src: () => v - 1 }); assert.equal(r.no, undefined, JSON.stringify(r.no)); j = r.journal; return r; };
  go({ t: 'fight.start' }, 5);
  const e = go({ t: 'roll.init' }, 5).out.roll;
  const was = j.hero.state.turn.init;
  go({ t: 'reroll', roll: e, via: 'insp', die: 0 }, 12);
  assert.equal(j.hero.state.turn.init, was + 7);
  assert.equal(j.hero.state.insp || 0, 0);
});
