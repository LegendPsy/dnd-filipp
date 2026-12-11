// М7 «кнопки без результата», часть 1: умение, которое даёт атаки (grant), — следующие такие атаки уже оплачены.
// Шквал ударов монаха (PHB 2014, стр. 78): после действия Атака бонусным действием и 1 ци — два безоружных удара.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { standInBundle, walk } from '../rules/helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** @param {string} cls @param {string} sub @param {number} L */
function at(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls);
  return out;
}

/** Команды подряд; отказ — ошибка. @param {any} h @param {any[]} cmds */
function run(h, cmds) {
  let hero = h;
  /** @type {any} */
  let r = null;
  for (const cmd of cmds) {
    r = apply(hero, cmd, rules, { src: () => 9 });
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act || cmd.with || ''}: отказ «${r.no?.n}»`);
    hero = r.hero;
  }
  return { hero, out: r.out };
}

test('Шквал ударов: два безоружных удара без своей цены, третий — уже нечем', () => {
  const monk = at('monk', 'way-of-the-open-hand', 2);
  const start = run(monk, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'attack', with: 'unarmed' }]);
  const fl = run(start.hero, [{ t: 'use', act: 'flurry-of-blows' }]);
  assert.deepEqual(fl.out.grant, { n: 2, only: 'unarmed', by: 'flurry-of-blows' });
  const one = run(fl.hero, [{ t: 'attack', with: 'unarmed' }]);
  assert.equal(one.out.granted, 'flurry-of-blows');
  const two = run(one.hero, [{ t: 'attack', with: 'unarmed' }]);
  assert.equal(two.out.granted, 'flurry-of-blows');
  assert.equal(two.hero.state.turn.used.grant, undefined, 'оплаченные атаки кончились');
  const three = apply(two.hero, { t: 'attack', with: 'unarmed' }, rules, { src: () => 9 });
  assert.ok(three.no, 'третий удар: действие и бонусное уже потрачены');
});

test('оплаченные безоружные удары не годятся для оружия', () => {
  const monk = at('monk', 'way-of-the-open-hand', 2);
  monk.bag.items = [...monk.bag.items.filter((/** @type {any} */ x) => x.eq !== 'main' && x.eq !== 'both'), { uid: 'q', id: 'quarterstaff', eq: 'main' }];
  const fl = run(monk, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'attack', with: 'unarmed' }, { t: 'use', act: 'flurry-of-blows' }]);
  const r = apply(fl.hero, { t: 'attack', with: 'q' }, rules, { src: () => 9 });
  assert.ok(r.no, 'посох — не безоружный удар: нужна своя цена, а её нет');
});
