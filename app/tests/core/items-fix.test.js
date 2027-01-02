// Поправки данных вещей по книге (rules/2014/items/fix.js): числа и цена хода совпадают с английским текстом.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { items } from '../../rules/2014/items/index.js';

const get = (/** @type {string} */ id) => /** @type {any} */ (items.find((i) => i.id === id));
const mod = (/** @type {any} */ it, /** @type {string} */ k) => (it.mods || []).filter((/** @type {any} */ m) => m.k === k);

test('Незерийское кольцо: +1 к спасброскам, не +4', () => {
  assert.deepEqual(mod(get('netherese-ring-of-protection'), 'save.all').filter((/** @type {any} */ m) => !m.if), [{ k: 'save.all', v: 1 }]);
});
test('Руидиевый доспех: +1 к КД нет, плавание со скоростью ходьбы', () => {
  const it = get('ruidium-armor');
  assert.equal(mod(it, 'ac').length, 0);
  assert.equal(mod(it, 'speed.swim')[0]?.v, 'speed.walk');
});
test('Кожаный доспех голема: +1 к спасброскам только против магии', () => {
  assert.equal(mod(get('leather-golem-armor'), 'save.all')[0]?.if, 'vs:spell|magic');
});
test('цена хода по книге: бонусное действие и призыв элементаля действием', () => {
  for (const a of get('weapon-of-thrones-command').acts) assert.equal(a.cost, 'bonus', a.id);
  for (const a of get('armor-of-weightlessness').acts) assert.equal(a.cost, 'bonus', a.id);
  for (const id of ['bowl-of-commanding-water-elementals', 'brazier-of-commanding-fire-elementals', 'censer-of-controlling-air-elementals', 'stone-of-controlling-earth-elementals']) {
    assert.equal(get(id).acts[0].cost, 'action', id);
  }
  assert.equal(mod(get('weapon-of-thrones-command'), 'skill.prof.persuasion').length, 1);
});
