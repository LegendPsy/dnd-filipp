// @ts-check
// Основа «Правила 2024» и герой сразу нужного уровня (engine/create/now.js): подкласс спрашивают с 3 уровня, на 19 эпический дар,
// черты без согласия мастера; числа на листе те же, что у выросшего по одному уровню. Сами числа основы — base-24.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LATE } from './late-classes.js';
import { makeTables } from '../../rules/table.js';
import { quick } from '../../rules/2014/create/quick.js';
import { nowCreator } from '../../engine/create/now.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { nowDraft, NUMS } from '../helpers/now-hero.js';

const EDITION = { edition: '2024' }, R = makeTables().of(EDITION), C = nowCreator(R, { quick });
const start = (/** @type {number} */ lvl) => C.answer(C.start(EDITION), 'level', lvl);
const ask = (/** @type {any} */ d, /** @type {string} */ id) => /** @type {any} */ (C.questions(d).find((/** @type {any} */ q) => q.id === id));
/** @param {any} d @param {string} who */
function build(d, who) {
  const { hero, problems } = C.finish(d);
  assert.deepEqual(problems, [], who);
  assert.deepEqual(checkHero({ ...hero, id: 'a'.repeat(32) }, R), [], who);
  assert.equal(hero.edition, '2024', who);
  return { hero, s: /** @type {any} */ (derive(hero, R)) };
}

test('все классы сразу на 5 уровне: числа как вписали, подкласс взят на 3', () => {
  for (const cls of LATE) {
    const { d, ids } = nowDraft(C, { cls, lvl: 5, high: true, d: start(5) });
    const { hero, s } = build(d, cls);
    assert.deepEqual(s.scores, NUMS, cls);
    assert.deepEqual(hero.build.lv.map((/** @type {any} */ e) => !!e.sub), [false, false, true, false, false], cls);
    assert.ok(ids.indexOf('bg') < ids.indexOf('race'), `${cls}: прошлое раньше рода`);
    assert.ok(s.feats.some((/** @type {any} */ f) => R.feats.get(f.id)?.cat === 'origin'), `${cls}: черта предыстории`);
  }
});

test('1 и 2 уровень: о подклассе не спрашивают', () => {
  for (const lvl of [1, 2]) {
    const { d, ids } = nowDraft(C, { cls: 'cleric', lvl, d: start(lvl) });
    build(d, `жрец ${lvl}`);
    assert.ok(!ids.some((x) => /^sub/.test(x)), ids.join(' '));
  }
});

test('стандартный набор: предыстория даёт +2 и +1, раса ничего; 20 уровень: на 19 спрашивают об эпическом даре, он поднимает выше 20', () => {
  const { d } = nowDraft(C, {
    cls: 'fighter', lvl: 20, gen: 'array', race: 'human', d: start(20),
    say: (q) => (q.id === 'bg' ? 'soldier' : q.id === 'plus:bg-asi' ? { str: 2, con: 1 } : q.id === 'asi@19' ? 'boon-of-fortitude' : undefined),
  });
  const q = ask(d, 'asi@19');
  assert.match(q.ask, /Эпический дар/);
  const top = q.options.filter((/** @type {any} */ o) => o.top);
  assert.ok(top.length > 5 && top.every((/** @type {any} */ o) => R.feats.get(o.id)?.cat === 'epic'));
  assert.ok(!ask(d, 'asi@4').options.some((/** @type {any} */ o) => R.feats.get(o.id)?.cat === 'epic'), 'на 4 уровне даров нет');
  const { hero, s } = build(d, 'воин 20');
  const sum = (/** @type {Record<string, number>} */ x) => Object.values(x).reduce((a, b) => a + b, 0);
  // предыстория 3, шесть увеличений воина (4, 6, 8, 12, 14, 16) по 2, дар 1
  assert.equal(sum(s.scores) - sum(hero.build.base), 3 + 6 * 2 + 1);
  assert.ok(s.feats.some((/** @type {any} */ f) => f.id === 'boon-of-fortitude'));
});

test('два класса: ячейки паладина половиной вверх', () => {
  const { d } = nowDraft(C, { cls: 'paladin', lvl: 9, mix: 'sorcerer', mixn: 4, base: { str: 15, dex: 10, con: 14, int: 8, wis: 10, cha: 16 }, d: start(9) });
  assert.deepEqual(build(d, 'паладин 5 и чародей 4').s.slots.map((/** @type {any} */ x) => x.max ?? x), [4, 3, 3, 1]);
});
