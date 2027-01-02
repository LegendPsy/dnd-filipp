// Одинаковые вещи лежат одной стопкой, откуда бы ни пришли (находка ПТ-6).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { rules2014 } from '../../rules/2014/index.js';
import { apply } from '../../engine/core/apply.js';
import { usesOf } from '../../engine/core/ready.js';
import { SORC5 } from '../../samples/sorc5.js';

const rules = makeRules(rules2014());
const bag = (/** @type {any[]} */ items) => ({ ...structuredClone(SORC5), bag: { items, money: {} } });
const add = (/** @type {any} */ h, /** @type {any} */ cmd) => { const r = apply(h, { t: 'item.add', ...cmd }, rules); assert.ok(!r.no, JSON.stringify(r.no)); return r; };
const look = (/** @type {any} */ h) => h.bag.items.map((/** @type {any} */ x) => [x.id ?? x.name, x.n ?? 1]);

test('зелье к зелью, факел к факелу, своя вещь к своей; отметка «к бою» остаётся у стопки', () => {
  let h = bag([{ uid: 'i1', id: 'potion-of-healing', n: 2, rdy: true }]);
  const r = add(h, { id: 'potion-of-healing' });
  h = r.hero;
  assert.deepEqual([look(h), r.out.uid], [[['potion-of-healing', 3]], 'i1']);
  assert.deepEqual(usesOf(h, rules).map((x) => [x.it.n, x.on]), [[3, true]]);
  for (let i = 0; i < 3; i++) h = add(h, { id: 'torch' }).hero;
  h = add(add(h, { name: 'Перо ворона' }).hero, { name: 'Перо ворона', n: 2 }).hero;
  assert.deepEqual(look(h), [['potion-of-healing', 3], ['torch', 3], ['Перо ворона', 3]]);
});

test('порознь: другая, надетая, в рюкзаке, с зарядами, с настройкой, неизученная, рюкзак, чистый свиток', () => {
  const two = (/** @type {any} */ old, /** @type {any} */ cmd) => look(add(bag([{ uid: 'i1', ...old }]), cmd).hero).length;
  assert.equal(two({ name: 'Перо' }, { name: 'Перо', note: 'чёрное' }), 2);
  assert.equal(two({ id: 'dagger', eq: 'main' }, { id: 'dagger' }), 2);
  assert.equal(two({ id: 'torch', in: 'i9' }, { id: 'torch' }), 2);
  assert.equal(two({ id: 'wand-of-magic-missiles' }, { id: 'wand-of-magic-missiles' }), 2);
  assert.equal(two({ id: 'cloak-of-protection' }, { id: 'cloak-of-protection' }), 2);
  assert.equal(two({ id: 'potion-of-healing', hid: true }, { id: 'potion-of-healing', hid: true }), 2);
  assert.equal(two({ id: 'backpack' }, { id: 'backpack' }), 2);
  assert.equal(two({ id: 'spell-scroll-3rd-level' }, { id: 'spell-scroll-3rd-level' }), 2);
  assert.equal(two({ id: 'spell-scroll-3rd-level', sp: 'fireball' }, { id: 'spell-scroll-3rd-level', sp: 'fireball' }), 1);
});
