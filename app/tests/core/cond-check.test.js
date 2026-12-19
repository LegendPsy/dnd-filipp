// @ts-check
// Окно «Состояния»: проба черновика до «Применить» (engine/ui/cond-check.js, Алексей 2026-12-19) —
// иммунитет не включится и назван источник, спасбросок с преимуществом, что идёт вместе, что держится от другого.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { condCheck } from '../../engine/ui/cond-check.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { CONDITIONS } from '../../engine/format/dict.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const ids = Object.keys(CONDITIONS).filter((id) => id !== 'exhaustion');
/** @param {any} h @param {string[]} on @param {number} [exh] */
const check = (h, on, exh = 0) => condCheck(h, rules, ids, { on: new Set(on), exh });

test('иммунитет: Окаменевший на герое — Отравленный не включится, источник назван, «Применить» его пропустит', () => {
  let h = structuredClone(FIXTURE.hero);
  h = apply(h, { t: 'cond.on', id: 'petrified' }, rules).hero;
  const r = check(h, ['petrified', 'poisoned']);
  assert.equal(r.notes.poisoned?.no, true);
  assert.match(r.notes.poisoned.lines[0].t, /иммунитет/);
  assert.deepEqual(r.notes.poisoned.lines[0].src?.map((/** @type {any} */ s) => s.id), ['petrified']);
  assert.ok(r.skip.has('poisoned'));
  assert.deepEqual(r.cmds, []);
});

test('иммунитет из черновика: Окаменевший и Отравленный отмечены вместе — яд не включится', () => {
  const r = check(structuredClone(FIXTURE.hero), ['petrified', 'poisoned']);
  assert.equal(r.notes.poisoned?.no, true);
  assert.deepEqual(r.cmds, [{ t: 'cond.on', id: 'petrified' }]);
  assert.match(r.notes.petrified.lines.map((l) => l.t).join(' '), /Вместе с ним сами включатся: недееспособный/);
});

test('спасбросок с преимуществом: стойкость дварфа против яда — золотой «!» с источником', () => {
  const h = structuredClone(FIXTURE.hero);
  h.build.race = 'dwarf';
  const r = check(h, ['poisoned']);
  const l = r.notes.poisoned?.lines.find((x) => /с преимуществом/.test(x.t));
  assert.ok(l, 'есть строка про спасбросок');
  assert.ok(!r.notes.poisoned.no);
  assert.ok(l.src?.length, 'источник назван');
  assert.deepEqual(r.cmds, [{ t: 'cond.on', id: 'poisoned' }]);
});

test('держится от другого: Парализованный на герое — Недееспособный нельзя снять отдельно', () => {
  const h = apply(structuredClone(FIXTURE.hero), { t: 'cond.on', id: 'paralyzed' }, rules).hero;
  const r = check(h, ['paralyzed']);
  assert.deepEqual(r.notes.incapacitated?.held, ['paralyzed']);
  assert.equal(check(h, []).notes.incapacitated, undefined, 'сняли паралич — держаться нечему');
});

test('порядок как у «Применить»: снять, истощение, включить', () => {
  const h = apply(structuredClone(FIXTURE.hero), { t: 'cond.on', id: 'prone' }, rules).hero;
  assert.deepEqual(check(h, ['blinded'], 2).cmds, [{ t: 'cond.off', id: 'prone' }, { t: 'exh.set', n: 2 }, { t: 'cond.on', id: 'blinded' }]);
});
