// Воровские рефлексы (PHB 2014, стр. 97): Вор 17 уровня в первом раунде боя ходит дважды — на своей инициативе
// и на инициативе − 10; не если застигнут врасплох. Ход ведёт ядро: turn.start {second}.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { checkHero } from '../../engine/format/hero.js';
import { standInBundle, walk } from '../rules/helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** @param {string} sub @param {number} L */
function rogue(sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, 'rogue');
  return out;
}

/** @param {any} h @param {any[]} cmds */
function run(h, cmds) {
  let hero = h;
  for (const cmd of cmds) {
    const r = apply(hero, cmd, rules, { src: () => 9 });
    assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
    assert.deepEqual(checkHero(r.hero, rules), [], cmd.t);
    hero = r.hero;
  }
  return hero;
}

test('Вор 17: второй ход в первом раунде, раунд тот же; третьего нет, во втором раунде нет', () => {
  const h = run(rogue('thief', 17), [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'attack', with: 'unarmed' }, { t: 'turn.end' }]);
  const two = run(h, [{ t: 'turn.start', second: true }]);
  assert.equal(two.state.turn.round, 1, 'раунд не сменился');
  assert.equal(two.state.turn.me, true);
  assert.deepEqual(two.state.turn.used, {}, 'действие снова есть');
  const after = run(two, [{ t: 'turn.end' }]);
  assert.equal(apply(after, { t: 'turn.start', second: true }, rules).no?.code, 'no-second');
  const r2 = run(after, [{ t: 'turn.start' }, { t: 'turn.end' }]);
  assert.equal(r2.state.turn.round, 2);
  assert.equal(apply(r2, { t: 'turn.start', second: true }, rules).no?.code, 'no-second');
});

test('застигнутый врасплох Вор и не Вор второго хода не получают', () => {
  const surp = run(rogue('thief', 17), [{ t: 'fight.start', surp: true }, { t: 'turn.start' }, { t: 'turn.end' }]);
  assert.match(apply(surp, { t: 'turn.start', second: true }, rules).no?.n || '', /врасплох/);
  const low = run(rogue('thief', 13), [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'turn.end' }]);
  assert.match(apply(low, { t: 'turn.start', second: true }, rules).no?.n || '', /Воровские рефлексы/);
  const sin = run(rogue('assassin', 17), [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'turn.end' }]);
  assert.ok(apply(sin, { t: 'turn.start', second: true }, rules).no);
});
