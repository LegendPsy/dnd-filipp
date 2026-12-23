// «К бою» (Алексей 2026-12-23): на «Бое» только то, что в руках, надето, настроено или взято к бою; вещи на продажу
// туда не попадают (engine/core/ready.js, places.js fightMore).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { fightMore } from '../../engine/core/places.js';
import { usesOf } from '../../engine/core/ready.js';
import { rules2014 } from '../../rules/2014/index.js';
import { TEMBEL } from '../../samples/tembel.js';

const rules = makeRules(rules2014());

/** @param {any[]} items */
const hero = (items) => ({ ...structuredClone(TEMBEL), bag: { items, money: {} } });
/** @param {any} h @param {any} cmd */
function ok(h, cmd) {
  const r = apply(h, cmd, rules, { src: () => 9 });
  assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r.hero;
}
/** Вещи, чьи кнопки стоят на «Бое». @param {any} h */
const inFight = (h) => [...new Set(fightMore(derive(h, rules), rules).map((x) => (x.kind === 'act' ? x.act.item : undefined)).filter(Boolean))].sort();

test('пока ничего не отмечали, на «Бое» всё, что было; новая находка сама не встаёт', () => {
  let h = hero([{ uid: 'a', id: 'potion-of-healing' }, { uid: 'b', id: 'alchemists-fire' }]);
  assert.deepEqual(inFight(h), ['a', 'b']);
  h = ok(h, { t: 'item.add', id: 'potion-of-flying' });
  const uid = h.bag.items[2].uid;
  assert.deepEqual(inFight(h), ['a', 'b'], 'находка на продажу на «Бое» не появилась');
  assert.ok((derive(h, rules).acts || []).some((/** @type {any} */ a) => a.item === uid), 'но пользоваться ею можно: она в сумке');
  h = ok(h, { t: 'item.ready', uid, on: true });
  assert.deepEqual(inFight(h), ['a', 'b', uid].sort());
  h = ok(h, { t: 'item.ready', uid: 'a', on: false });
  assert.deepEqual(inFight(h), ['b', uid].sort());
});

test('оружие и вещи из сумки отмечаются отдельно: выбор зелья не прячет мечи', () => {
  const h = ok(hero([{ uid: 's', id: 'dagger' }, { uid: 'p', id: 'potion-of-healing' }]), { t: 'item.ready', uid: 'p', on: false });
  assert.equal(derive(h, rules).attacks.find((/** @type {any} */ a) => a.uid === 's')?.ready, true);
  assert.deepEqual(inFight(h), []);
});

test('надетое и взятое в руку работают без отметки; надевать к бою нельзя, из рюкзака вещь достаётся', () => {
  const h = hero([{ uid: 'w', id: 'wand-of-magic-missiles', eq: 'main' }, { uid: 'v', id: 'wand-of-magic-missiles' }, { uid: 'k', id: 'backpack' }, { uid: 'p', id: 'potion-of-healing', in: 'k', rdy: false }]);
  assert.deepEqual(inFight(h), ['w']);
  assert.match(apply(h, { t: 'item.ready', uid: 'w', on: true }, rules, { src: () => 9 }).no?.n || '', /К бою берут/);
  const h2 = ok(h, { t: 'item.ready', uid: 'p', on: true });
  assert.equal(h2.bag.items.find((/** @type {any} */ x) => x.uid === 'p').in, undefined);
  assert.deepEqual(usesOf(h2, rules).map((x) => [x.it.uid, x.on]), [['p', true]]);
});
