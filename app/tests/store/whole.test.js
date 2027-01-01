// Вещь через общие запасы приходит такой, какой её отдали (находка ОЩ-49): заклинание свитка, остаток зарядов, описание.
// Сервер прежнего вида лишнее поле выбрасывает: lossOf говорит, что пропало бы.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { moveOn } from '../../engine/store/post.js';
import { stockOf, lossOf, faceOf } from '../../engine/store/whole.js';
import { fakePartyServer } from '../../engine/ui/learn/party-fake.js';

const rules = makeRules(rules2014());
const empty = () => ({ bag: { items: [], money: {} } });
/** @param {any} what */
const made = (what) => /** @type {any} */ (moveOn(empty(), { in: what }, rules)).hero.bag.items[0];
const scroll = [...rules.items.values()].find((x) => x.cat === 'scroll' && !x.sp), wand = [...rules.items.values()].find((x) => x.magic?.charges?.max === 7);

test('обычная вещь едет ключом, как раньше; надетость и место в рюкзаке её необычной не делают', () => {
  for (const id of ['potion-of-healing', 'longsword', wand.id]) assert.deepEqual(stockOf({ ...made({ id }), uid: 'i9', n: 3, in: 'i2', rdy: true }, made({ id }), id), { k: id }, id);
  assert.deepEqual(stockOf({ uid: 'i1', name: 'Камень' }, made({ name: 'Камень' }), 'n:камень'), { k: 'n:камень' });
  assert.equal(lossOf({ ...made({ id: wand.id }), ch: 0 }, made({ id: wand.id })), '');
});

test('свиток, начатая палочка и вещь с описанием едут целиком; разные не слипаются, одинаковые слипаются', () => {
  const fire = { ...made({ id: scroll.id }), sp: 'fireball' }, ice = { ...fire, sp: 'ice-storm' }, used = { ...made({ id: wand.id }), ch: 7 }, told = { uid: 'i3', name: 'Камень', note: 'тёплый' };
  const k = (/** @type {any} */ it) => stockOf(it, made(it.id ? { id: it.id } : { name: it.name }), 'plain');
  assert.equal(k(fire).it.sp, 'fireball');
  assert.equal(k(used).it.ch, 7);
  assert.equal(k(told).it.note, 'тёплый');
  assert.notEqual(k(fire).k, k(ice).k);
  assert.equal(k(fire).k, k({ sp: 'fireball', n: 2, uid: 'i77', id: fire.id, ...(fire.base ? { base: fire.base } : {}) }).k);
  assert.ok(k(fire).k.length <= 80);
  assert.equal(lossOf(told, made({ name: 'Камень' })), 'note');
  assert.equal(lossOf(fire, made({ id: scroll.id })), 'all');
});

test('из запасов вещь ложится в сумку целиком, вторая такая же — в ту же стопку', () => {
  const used = { id: wand.id, ch: 7, note: 'трещина' };
  let h = /** @type {any} */ (moveOn(empty(), { got: { it: used, n: 1 } }, rules)).hero;
  h = /** @type {any} */ (moveOn(h, { got: { it: Object.fromEntries(Object.entries(used).reverse()), n: 1 } }, rules)).hero;
  h = /** @type {any} */ (moveOn(h, { got: { it: { ...used, ch: 2 }, n: 1 } }, rules)).hero;
  assert.deepEqual(h.bag.items.map((/** @type {any} */ x) => [x.ch, x.n || 1, x.note]), [[7, 2, 'трещина'], [2, 1, 'трещина']]);
  assert.equal(faceOf(h.bag.items[0]), faceOf(used));
});

test('сервер понарошку: новый хранит вещь, прежний лишнее выбрасывает и не говорит whole', async () => {
  const A = 'a'.repeat(32);
  for (const old of [false, true]) {
    const s = fakePartyServer({ heroes: [A], ms: 0, old });
    await s.rpc('app_party_make', { p_hero: A, p_card: {} });
    const r = /** @type {any} */ (await s.rpc('app_party_change', { p_hero: A, p_ch: { stock: { k: 'it:1', id: 'x', name: 'Свиток', d: 1, it: { id: 'x', sp: 'fireball' } } } })).data.state;
    assert.deepEqual([r.whole, r.stock[0].it?.sp], old ? [undefined, undefined] : [true, 'fireball']);
  }
});
