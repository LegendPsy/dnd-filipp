// Обычное снаряжение 2014 как данные (тред E4). Цифры ниже переписаны руками из книги (страница dnd.su «Доспехи, оружие, снаряжение, инструменты»),
// а не вычислены из самих данных. Полную сверку каждой строки делает verify.py (см. rules/2014/items/README.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { rules2014 } from '../../rules/2014/index.js';
import { items as allItems, basicItems as items } from '../../rules/2014/items/index.js';
import { fitsAny } from '../../engine/create/equip.js';

const rules = makeRules(rules2014());
const it = (/** @type {string} */ id) => /** @type {any} */ (rules.items.get(id));

test('вещи: ни одной ошибки формата, id не повторяются, всё считается по числам', () => {
  const errs = checkRules(rules2014()).filter((e) => e.startsWith('item '));
  assert.deepEqual(errs, []);
  assert.equal(new Set(allItems.map((x) => x.id)).size, allItems.length);
  const by = (/** @type {string} */ cat) => items.filter((x) => x.cat === cat).length;
  assert.equal(by('weapon'), 43);
  assert.equal(by('armor') + by('shield'), 13);
  assert.equal(by('tool'), 37);
  assert.equal(by('pack'), 7);
  assert.equal(by('ammo'), 4);
  assert.equal(items.length, 207);
});

test('оружие: 14 простого, 23 воинского из книги игрока и шесть из других книг', () => {
  const w = items.filter((x) => x.cat === 'weapon');
  assert.equal(w.filter((x) => x.book === 'phb' && x.weapon.cat === 'simple').length, 14);
  assert.equal(w.filter((x) => x.book === 'phb' && x.weapon.cat === 'martial').length, 23);
  assert.equal(w.filter((x) => x.book !== 'phb').length, 6);
});

test('оружие: цифры из книги', () => {
  const rows = {
    longsword: ['15 gp', 3, '1d8', 'slash', ['versatile'], '1d10'],
    greatsword: ['50 gp', 6, '2d6', 'slash', ['heavy', 'two-handed']],
    rapier: ['25 gp', 2, '1d8', 'pierce', ['finesse']],
    dagger: ['2 gp', 1, '1d4', 'pierce', ['finesse', 'light', 'thrown'], undefined, [20, 60]],
    greataxe: ['30 gp', 7, '1d12', 'slash', ['heavy', 'two-handed']],
    maul: ['10 gp', 10, '2d6', 'blunt', ['heavy', 'two-handed']],
    halberd: ['20 gp', 6, '1d10', 'slash', ['heavy', 'reach', 'two-handed']],
    lance: ['10 gp', 6, '1d12', 'pierce', ['reach', 'special']],
    longbow: ['50 gp', 2, '1d8', 'pierce', ['ammunition', 'heavy', 'two-handed'], undefined, [150, 600]],
    'light-crossbow': ['25 gp', 5, '1d8', 'pierce', ['ammunition', 'loading', 'two-handed'], undefined, [80, 320]],
    'hand-crossbow': ['75 gp', 3, '1d6', 'pierce', ['ammunition', 'light', 'loading'], undefined, [30, 120]],
    'heavy-crossbow': ['50 gp', 18, '1d10', 'pierce', ['ammunition', 'heavy', 'loading', 'two-handed'], undefined, [100, 400]],
    javelin: ['5 sp', 2, '1d6', 'pierce', ['thrown'], undefined, [30, 120]],
    trident: ['5 gp', 4, '1d6', 'pierce', ['thrown', 'versatile'], '1d8', [20, 60]],
    dart: ['5 cp', 0.25, '1d4', 'pierce', ['finesse', 'thrown'], undefined, [20, 60]],
    sling: ['1 sp', 0, '1d4', 'blunt', ['ammunition'], undefined, [30, 120]],
    whip: ['2 gp', 3, '1d4', 'slash', ['finesse', 'reach']],
    scimitar: ['25 gp', 3, '1d6', 'slash', ['finesse', 'light']],
    'war-pick': ['5 gp', 2, '1d8', 'pierce', []],
    iklwa: ['1 gp', 3, '1d8', 'pierce', ['thrown'], undefined, [10, 30]],
  };
  for (const [id, [cost, lb, d, t, props, vers, rng]] of Object.entries(rows)) {
    const x = it(id);
    assert.ok(x, id);
    assert.equal(x.cost, cost, id + ' цена');
    assert.equal(x.lb, lb, id + ' вес');
    assert.equal(x.weapon.d, d, id + ' урон');
    assert.equal(x.weapon.t, t, id + ' вид урона');
    assert.deepEqual(x.weapon.props, props, id + ' свойства');
    assert.equal(x.weapon.vers, vers, id + ' универсальный урон');
    assert.deepEqual(x.weapon.rng, rng, id + ' дальность');
  }
  assert.equal(it('longbow').weapon.ammo, 'arrow');
  assert.equal(it('light-crossbow').weapon.ammo, 'bolt');
  assert.equal(it('blowgun').weapon.d, '1');
  assert.equal(it('net').weapon.d, '0');
});

test('доспехи: КД, Ловкость, Сила, Скрытность, металл', () => {
  const rows = {
    'padded-armor': ['5 gp', 8, 'light', 11, true, undefined, 'dis', undefined],
    'leather-armor': ['10 gp', 10, 'light', 11, true, undefined, undefined, undefined],
    'studded-leather-armor': ['45 gp', 13, 'light', 12, true, undefined, undefined, undefined],
    'hide-armor': ['10 gp', 12, 'medium', 12, 2, undefined, undefined, undefined],
    'chain-shirt': ['50 gp', 20, 'medium', 13, 2, undefined, undefined, true],
    'scale-mail': ['50 gp', 45, 'medium', 14, 2, undefined, 'dis', true],
    breastplate: ['400 gp', 20, 'medium', 14, 2, undefined, undefined, true],
    'half-plate': ['750 gp', 40, 'medium', 15, 2, undefined, 'dis', true],
    'ring-mail': ['30 gp', 40, 'heavy', 14, undefined, undefined, 'dis', true],
    'chain-mail': ['75 gp', 55, 'heavy', 16, undefined, 13, 'dis', true],
    'splint-armor': ['200 gp', 60, 'heavy', 17, undefined, 15, 'dis', true],
    'plate-armor': ['1500 gp', 65, 'heavy', 18, undefined, 15, 'dis', true],
    shield: ['10 gp', 6, 'shield', 2, undefined, undefined, undefined, undefined],
  };
  for (const [id, [cost, lb, cat, ac, dex, str, stealth, metal]] of Object.entries(rows)) {
    const a = it(id);
    assert.equal(a.cost, cost, id + ' цена');
    assert.equal(a.lb, lb, id + ' вес');
    assert.equal(a.cat, cat === 'shield' ? 'shield' : 'armor');
    assert.deepEqual(a.armor, Object.fromEntries(Object.entries({ cat, ac, dex, str, stealth, metal }).filter(([, v]) => v !== undefined)), id);
  }
});

test('наборы: состав из книги и все вещи внутри существуют', () => {
  const sum = (/** @type {string} */ id) => it(id).contains.map((/** @type {any} */ c) => `${c.id}${c.n ? '×' + c.n : ''}`).join(' ');
  assert.equal(it('explorers-pack').cost, '10 gp');
  assert.equal(sum('explorers-pack'), 'backpack bedroll mess-kit tinderbox torch×10 rations×10 waterskin hempen-rope');
  assert.equal(it('dungeoneers-pack').cost, '12 gp');
  assert.equal(sum('dungeoneers-pack'), 'backpack crowbar hammer piton×10 torch×10 tinderbox rations×10 waterskin hempen-rope');
  assert.equal(it('burglars-pack').cost, '16 gp');
  assert.equal(it('burglars-pack').contains.length, 14);
  assert.equal(it('entertainers-pack').cost, '40 gp');
  assert.equal(sum('entertainers-pack'), 'backpack bedroll costume-clothes×2 candle×5 rations×5 waterskin disguise-kit');
  assert.equal(it('diplomats-pack').cost, '39 gp');
  assert.equal(it('priests-pack').cost, '19 gp');
  assert.equal(it('scholars-pack').cost, '40 gp');
  for (const p of items.filter((x) => x.cat === 'pack')) for (const c of p.contains) assert.ok(it(c.id), `${p.id}: нет «${c.id}»`);
});

test('фокусировки и инструменты находятся по «любое …» из списков снаряжения классов', () => {
  const any = (/** @type {string} */ k) => items.filter((x) => fitsAny(k, x)).length;
  assert.equal(any('simple'), 16);
  assert.equal(any('martial'), 27);
  assert.equal(any('arcane-focus'), 5);
  assert.equal(any('druid-focus'), 4);
  assert.equal(any('holy-symbol'), 3);
  assert.equal(any('gaming'), 4);
  assert.equal(any('artisan'), 17);
  assert.equal(any('music'), 10);
  assert.equal(it('component-pouch').focus, 'pouch');
  // то, что берёт чародей в стартовом снаряжении
  for (const id of ['light-crossbow', 'bolt', 'component-pouch', 'dungeoneers-pack', 'explorers-pack', 'dagger']) assert.ok(it(id), id);
});

test('пачки и мелочи: цена и вес как в таблице', () => {
  assert.deepEqual([it('arrow').cost, it('arrow').lb, it('arrow').qty], ['1 gp', 1, 20]);
  assert.deepEqual([it('bolt').cost, it('bolt').lb, it('bolt').qty], ['1 gp', 1.5, 20]);
  assert.deepEqual([it('sling-bullet').cost, it('sling-bullet').lb], ['4 cp', 1.5]);
  assert.deepEqual([it('ball-bearings').qty, it('ball-bearings').cost], [1000, '1 gp']);
  assert.deepEqual([it('torch').cost, it('torch').lb], ['1 cp', 1]);
  assert.deepEqual([it('rations').cost, it('rations').lb], ['5 sp', 2]);
  assert.deepEqual([it('spyglass').cost, it('spyglass').lb], ['1000 gp', 1]);
  assert.deepEqual([it('piton').cost, it('piton').lb], ['5 cp', 0.25]);
  assert.deepEqual([it('hempen-rope').cost, it('hempen-rope').lb], ['1 gp', 10]);
  assert.deepEqual([it('potion-of-healing').cost, it('potion-of-healing').cat], ['50 gp', 'potion']);
});
