// Арбалет звёздного выстрела («Книга многих вещей», стр. 38) по английской книге.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hero, D, run, FIGHT, use, onHit, rules } from './final-kit.js';

const ID = 'starshot-crossbow';
/** Воин 5 уровня с арбалетом в руках. @param {string} base */
const shooter = (base) => {
  const h = hero('fighter', 5, 'champion');
  h.bag.items = [{ uid: 'w0', id: ID, base, eq: 'main', att: true }];
  return h;
};
const row = (/** @type {any} */ h) => D(h).attacks.find((/** @type {any} */ a) => a.uid === 'w0');

test('три вида: ручной, лёгкий, тяжёлый; настройка и 3 заряда, на рассвете 1к3; перезарядка не мешает', () => {
  const rec = rules.items.get(ID);
  assert.deepEqual(rec.base.of, ['hand-crossbow', 'light-crossbow', 'heavy-crossbow']);
  assert.deepEqual([rec.magic.rarity, rec.magic.attune, rec.magic.charges], ['rare', true, { max: 3, on: 'dawn', back: '1d3' }]);
  for (const [base, die] of [['hand-crossbow', '1d6'], ['light-crossbow', '1d8'], ['heavy-crossbow', '1d10']]) {
    const r = row(shooter(base));
    assert.ok(r, base);
    assert.notEqual(r.one, 'loading', `${base}: стреляет столько раз, сколько атак`);
    assert.ok(JSON.stringify(r.dmg).includes(die), `${base}: ${die}`);
  }
});

test('Равновесие: после попадания один раз лечит 1к8 + бонус мастерства', () => {
  let h = run(shooter('light-crossbow'), [...FIGHT, use('starshot-balance')]);
  h.state.hp.cur = 10;
  assert.ok(onHit(h, 'w0').includes('starshot-balance-heal'));
  h = run(h, [use('starshot-balance-heal', { self: true })], [5]);
  assert.equal(D(h).hp.cur, 10 + 5 + 3);
  assert.ok(!onHit(h, 'w0').includes('starshot-balance-heal'), 'второй раз не лечит');
});

test('Пламя: каждое попадание из арбалета +2к8 огнём; Плут: невидимость держится и после атаки', () => {
  const fire = run(shooter('heavy-crossbow'), [...FIGHT, use('starshot-flames')]);
  assert.deepEqual(row(fire).extra.map((/** @type {any} */ x) => [x.d, x.t]), [['2d8', 'fire']]);
  assert.ok(!row(shooter('heavy-crossbow')).extra?.length);
  let h = run(shooter('hand-crossbow'), [...FIGHT, use('starshot-rogue')]);
  assert.ok(D(h).cond.some((/** @type {any} */ c) => (c.id || c) === 'invisible'));
  h = run(h, [{ t: 'attack', with: 'w0' }], [10]);
  assert.ok(D(h).cond.some((/** @type {any} */ c) => (c.id || c) === 'invisible'));
});
