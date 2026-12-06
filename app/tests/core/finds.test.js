// Находки (этап И2): «не изучено», опознание (DMG, «Опознание волшебного предмета»), цена мастера и продажа (PHB, «Продажа сокровищ»).
// Числа ниже посчитаны вручную по книге: длинный меч 15 зм → продаётся за 7 зм 5 см; азурит 10 зм → за 10 зм; стрелы 1 зм за 20 → 2 штуки за 1 см.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent, checkCommand } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { sellPrice, costCp } from '../../engine/core/things.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const hero = () => { const h = structuredClone(FIXTURE.hero); h.bag.money = {}; h.bag.items = []; return h; };
/** @param {any} h @param {any} cmd */
const ok = (h, cmd) => {
  assert.deepEqual(checkCommand(cmd), [], JSON.stringify(cmd));
  const r = apply(h, cmd, rules);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  for (const e of r.events) assert.deepEqual(checkEvent(e), [], e.t);
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/** @param {any} h @param {any} cmd */
const no = (h, cmd) => { const r = apply(h, cmd, rules); assert.ok(r.no, 'ждал отказ'); return r.no; };
/** @param {any} h @param {string} uid */
const item = (h, uid) => h.bag.items.find((/** @type {any} */ x) => x.uid === uid);

test('цена строкой в медяках', () => {
  assert.equal(costCp('15 gp'), 1500);
  assert.equal(costCp('2 sp'), 20);
  assert.equal(costCp('5 cp'), 5);
  assert.equal(costCp(undefined), undefined);
});

test('находка без названия из правил: не изучено, мастер говорит «волшебная», короткий отдых — оказалась кольцом защиты', () => {
  const a = ok(hero(), { t: 'item.add', name: 'Серебряное кольцо из шкатулки', hid: true });
  const uid = a.out.uid;
  assert.equal(item(a.hero, uid).hid, true);
  assert.deepEqual(sellPrice(rules, item(a.hero, uid)), { cp: undefined, why: 'ask' });
  const b = ok(a.hero, { t: 'item.study', uid, how: 'detect', magic: true });
  assert.equal(item(b.hero, uid).mg, true);
  assert.equal(item(b.hero, uid).hid, true, 'Обнаружение магии не говорит, что это');
  assert.deepEqual(b.events, [{ t: 'item.study', uid, how: 'detect', magic: true }]);
  // без ответа «что это» — спросить
  assert.equal(no(b.hero, { t: 'item.study', uid, how: 'rest' }).code, 'need');
  const c = ok(b.hero, { t: 'item.study', uid, how: 'rest', as: 'ring-of-protection' });
  const it = item(c.hero, uid);
  assert.equal(it.id, 'ring-of-protection');
  assert.equal(it.found, 'Серебряное кольцо из шкатулки');
  assert.equal(it.hid, undefined);
  assert.equal(it.mg, true);
});

test('обычная находка: изучили — не волшебная', () => {
  const a = ok(hero(), { t: 'item.add', name: 'Ожерелье', hid: true });
  const b = ok(a.hero, { t: 'item.study', uid: a.out.uid, how: 'spell', magic: false });
  assert.equal(item(b.hero, a.out.uid).mg, false);
  assert.equal(item(b.hero, a.out.uid).hid, undefined);
});

test('пригубить можно только зелье; в бою изучать нельзя, а «Обнаружение магии» можно', () => {
  const a = ok(hero(), { t: 'item.add', name: 'Флакон с мутной жидкостью', hid: true });
  assert.equal(no(a.hero, { t: 'item.study', uid: a.out.uid, how: 'taste', as: 'ring-of-protection' }).code, 'bad');
  const b = ok(a.hero, { t: 'item.study', uid: a.out.uid, how: 'taste', as: 'potion-of-healing' });
  assert.equal(item(b.hero, a.out.uid).id, 'potion-of-healing');
  const f = ok(a.hero, { t: 'fight.start' });
  assert.equal(no(f.hero, { t: 'item.study', uid: a.out.uid, how: 'rest', magic: false }).code, 'fight');
  ok(f.hero, { t: 'item.study', uid: a.out.uid, how: 'detect', magic: false });
});

test('продажа по книге: снаряжение за половину, камень за полную, пачка стрел поштучно', () => {
  const a = ok(hero(), { t: 'item.add', id: 'longsword' });
  const b = ok(a.hero, { t: 'item.sell', uid: a.out.uid });
  assert.equal(item(b.hero, a.out.uid), undefined);
  assert.deepEqual(b.hero.bag.money, { gp: 7, sp: 5 });
  assert.deepEqual(b.events, [{ t: 'item.sell', uid: a.out.uid, n: 1, cp: 750 }, { t: 'money', gp: 7, sp: 5 }]);
  const c = ok(b.hero, { t: 'item.add', id: 'azurite', n: 3 });
  const d = ok(c.hero, { t: 'item.sell', uid: c.out.uid, n: 2 });
  assert.equal(item(d.hero, c.out.uid).n, undefined, 'остался один');
  assert.deepEqual(d.hero.bag.money, { gp: 27, sp: 5 });
  const e = ok(d.hero, { t: 'item.add', id: 'arrow', n: 2 });
  assert.deepEqual(sellPrice(rules, item(e.hero, e.out.uid)), { cp: 2, why: 'half' });
  const f = ok(e.hero, { t: 'item.sell', uid: e.out.uid });
  assert.deepEqual(f.hero.bag.money, { gp: 27, sp: 5, cp: 4 });
});

test('волшебную вещь продают по цене мастера; цена в руке торговца главнее', () => {
  const a = ok(hero(), { t: 'item.add', id: 'bag-of-holding' });
  const u = a.out.uid;
  assert.equal(no(a.hero, { t: 'item.sell', uid: u }).code, 'price');
  const b = ok(a.hero, { t: 'item.price', uid: u, gp: 250 });
  assert.equal(item(b.hero, u).price, 250);
  assert.deepEqual(sellPrice(rules, item(b.hero, u)), { cp: 25000, why: 'price' });
  const c = ok(b.hero, { t: 'item.sell', uid: u, gp: 300.5 });
  assert.deepEqual(c.hero.bag.money, { gp: 300, sp: 5 });
  // забыть цену
  const d = ok(b.hero, { t: 'item.price', uid: u });
  assert.equal(item(d.hero, u).price, undefined);
});

test('волшебное оружие с основой: основа только из списка вещи', () => {
  const a = ok(hero(), { t: 'item.add', id: 'sunsword', base: 'longsword' });
  assert.equal(item(a.hero, a.out.uid).base, 'longsword');
  assert.equal(no(hero(), { t: 'item.add', id: 'sunsword', base: 'dagger' }).code, 'bad');
  const w = rules.items.get('plus-1-weapon');
  assert.equal(w.base.cat, 'weapon');
  ok(hero(), { t: 'item.add', id: 'plus-1-weapon', base: 'rapier' });
  assert.equal(no(hero(), { t: 'item.add', id: 'plus-1-weapon', base: 'plate-armor' }).code, 'bad');
});
