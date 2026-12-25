// Последняя сверка, шаг 6: вещи, которых не было в приложении (огнестрел, скакуны и повозки, маски драконов, шипастый доспех,
// безделушки остальных книг). По проверке на каждую семью и каждое новое слово ядра. Числа из английских книг.
// Данные: rules/2014/items/{firearms,mounts,magic-more,trinket-tables}.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { loadOf } from '../../engine/core/load.js';
import { blankSorcerer } from './helpers.js';

const rules = makeRules(rules2014());
/** Герой класса с вещами [id, где, поля]. @param {string} cls @param {number} n @param {any[]} [items] @param {(h: any) => void} [f] */
const hero = (cls, n, items = [], f) => {
  const h = blankSorcerer('wild-magic');
  h.build.race = 'dwarf';
  h.build.sub = 'hill';
  h.build.lv = Array.from({ length: n }, () => ({ cls, hp: 'avg', picks: {} }));
  h.build.lv[0].hp = 'max';
  h.build.base = { str: 14, dex: 16, con: 14, int: 10, wis: 10, cha: 14 };
  h.bag.items = items.map(([id, eq, more], i) => ({ uid: `w${i}`, id, ...(eq ? { eq } : {}), ...(more || {}) }));
  f?.(h);
  h.state.hp.cur = derive(h, rules).hp.max;
  return h;
};
const sheet = (/** @type {any} */ h) => derive(h, rules);
const row = (/** @type {any} */ h, uid = 'w0') => sheet(h).attacks.find((/** @type {any} */ x) => x.uid === uid);
/** Команды подряд; vals — что выпадет на костях. @param {any} h @param {any[]} cmds @param {number[]} [vals] */
const run = (h, cmds, vals = []) => {
  let i = 0; /** @type {any} */ let r = { hero: h };
  for (const cmd of cmds) {
    r = apply(r.hero, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 });
    assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${JSON.stringify(r.no)}`);
  }
  // выборы создания здесь не сделаны нарочно: проверяется сумка и игра
  assert.deepEqual(checkHero(r.hero, rules).filter((e) => !e.startsWith('build.')), []);
  return r.hero;
};
const no = (/** @type {any} */ h, /** @type {any} */ cmd) => apply(h, cmd, rules, { src: () => 0 }).no;
const has = (/** @type {any} */ h, /** @type {string} */ id) => h.bag.items.find((/** @type {any} */ x) => x.id === id);
const armed = (/** @type {number} */ n) => hero('fighter', 5, [['revolver', 'main'], ['modern-bullet', '', { n }]]);

test('огнестрельное оружие (DMG 267–268): воинского мало, владеют отдельно или по правилу мастера', () => {
  const h = armed(10);
  assert.equal(row(h).prof, false);
  const bonus = row(h).hit;
  const on = structuredClone(h);
  on.house = { ...(on.house || {}), opt: { firearms: true } };
  assert.equal(row(on).prof, true, 'правило мастера «Огнестрельное оружие»');
  assert.equal(row(on).hit, bonus + sheet(on).pb);
  // тому, кто не владеет воинским оружием, правило мастера огнестрельного не даёт
  const wiz = structuredClone(hero('wizard', 3, [['pistol', 'main'], ['firearm-bullet', '', { n: 5 }]]));
  wiz.house = { ...(wiz.house || {}), opt: { firearms: true } };
  assert.equal(row(wiz).prof, false);
});

test('магазин: выстрел тратит патрон, пустой магазин ведёт к перезарядке, патроны берутся из сумки', () => {
  let h = run(armed(10), [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'attack', with: 'w0' }, { t: 'attack', with: 'w0' }], [10, 10]);
  assert.deepEqual(row(h).mag, { left: 4, max: 6 });
  assert.equal(has(h, 'modern-bullet').n, 10, 'патроны в сумке уходят при перезарядке, а не при выстреле');
  h = run(h, [{ t: 'use', act: 'revolver-reload-bonus' }]);
  assert.deepEqual(row(h).mag, { left: 6, max: 6 });
  assert.equal(has(h, 'modern-bullet').n, 8);
  assert.ok(no(h, { t: 'use', act: 'revolver-reload-bonus' }), 'полный магазин');
  const dry = structuredClone(h);
  dry.bag.items[0].ch = 6;
  const why = no(dry, { t: 'attack', with: 'w0' });
  assert.equal(why?.code, 'reload');
  assert.equal(why?.go, 'act:revolver-reload');
  // патронов мало: сколько есть, столько и вошло; пачка кончилась
  const few = structuredClone(armed(3));
  few.bag.items[0].ch = 6;
  const got = run(few, [{ t: 'use', act: 'revolver-reload' }]);
  assert.deepEqual(row(got).mag, { left: 3, max: 6 });
  assert.equal(has(got, 'modern-bullet'), undefined);
  assert.ok(no(got, { t: 'use', act: 'revolver-reload' }), 'патронов больше нет');
});

test('энергоячейка наполняет магазин целиком; очередь тратит десять патронов', () => {
  const l = hero('fighter', 5, [['laser-rifle', 'both', { ch: 29 }], ['energy-cell', '', { n: 2 }]]);
  const full = run(l, [{ t: 'use', act: 'laser-rifle-reload' }]);
  assert.deepEqual(row(full).mag, { left: 30, max: 30 });
  assert.equal(has(full, 'energy-cell').n ?? 1, 1);
  const a = run(hero('fighter', 5, [['automatic-rifle', 'both']]), [{ t: 'use', act: 'automatic-rifle-burst' }]);
  assert.deepEqual(row(a).mag, { left: 20, max: 30 });
  const last = hero('fighter', 5, [['automatic-rifle', 'both', { ch: 25 }]]);
  assert.ok(no(last, { t: 'use', act: 'automatic-rifle-burst' }), 'пяти патронов на очередь мало');
});

test('скакун: выводят на «Призванные», садятся верхом, в ношу героя не идёт и в сундук не лезет', () => {
  const h = hero('fighter', 5, [['warhorse-mount'], ['cart'], ['chest']]);
  assert.equal(loadOf(h, rules).items, rules.items.get('chest').lb, 'весит только сундук');
  const out = run(h, [{ t: 'use', act: 'warhorse-mount-out' }]);
  const s = out.state.sum[0];
  assert.deepEqual([s.id, s.kind], ['warhorse', 'mount']);
  assert.equal(run(out, [{ t: 'summon.ride', uid: s.uid }]).state.sum[0].ride, true);
  assert.ok(no(h, { t: 'item.put', uid: 'w0', into: 'w2' }), 'коня в сундук не кладут');
  assert.ok(has(out, 'warhorse-mount'), 'конь остался вашим');
  const loaded = run(h, [{ t: 'item.put', uid: 'w2', into: 'w0' }]);
  assert.equal(loadOf(loaded, rules).items, 0, 'сундук везёт конь');
});

test('маска дракона: сопротивление, а если оно уже есть — иммунитет; Харизма к КД только без доспеха', () => {
  const att = { att: true };
  const h = hero('fighter', 5, [['red-dragon-mask', 'worn', att]]);
  const bare = hero('fighter', 5, []);
  assert.deepEqual([sheet(h).defense.res, sheet(h).defense.imm], [['fire', 'poi'], []]);
  assert.equal(sheet(h).ac.v ?? sheet(h).ac, (sheet(bare).ac.v ?? sheet(bare).ac) + 2);
  const both = hero('fighter', 5, [['red-dragon-mask', 'worn', att]], (x) => { x.build.race = 'tiefling'; x.build.sub = 'standard'; });
  assert.ok(sheet(both).defense.imm.includes('fire'), 'тифлинг и так устойчив к огню');
  assert.ok(sheet(both).defense.from['imm.fire'].includes('Маска красного дракона'));
});

test('безделушка из таблицы становится вещью: своей или такой же вещью правил', () => {
  const h = hero('fighter', 5, [['trinket'], ['trinket-feywild'], ['trinket-goose-egg']]);
  const phb = run(h, [{ t: 'use', act: 'trinket-roll' }], [17]);
  assert.ok(has(phb, 'trinket-17'), 'семнадцатая безделушка Книги игрока');
  assert.equal(has(phb, 'trinket'), undefined, 'сама «безделушка» ушла');
  const fey = run(h, [{ t: 'use', act: 'trinket-feywild-roll' }], [34]);
  const row34 = rules.items.get('trinket-feywild').acts[0].table.find((/** @type {any[]} */ t) => t[0] <= 34 && t[1] >= 34);
  assert.ok(fey.bag.items.some((/** @type {any} */ x) => !x.id && x.name === row34[2]));
  const egg = run(h, [{ t: 'use', act: 'trinket-goose-egg-roll' }], [5]);
  assert.ok(has(egg, 'pearl-of-power'));
});

test('таблицы безделушек: кость покрыта целиком, строки короткие и не повторяются', () => {
  const tables = [...rules.items.values()].filter((/** @type {any} */ x) => x.acts?.[0]?.hook === 'table-item');
  assert.equal(tables.length, 26);
  for (const x of tables) {
    const { roll, table } = x.acts[0];
    let at = 0;
    for (const [from, to, what] of table) { assert.equal(from, at + 1, x.id); assert.ok(to >= from, x.id); at = to; assert.ok(what.length <= 110, `${x.id}: ${what}`); }
    assert.equal(roll, `1d${at}`, x.id);
    assert.equal(new Set(table.map((/** @type {any[]} */ t) => t[2])).size, table.length, `${x.id}: строка повторяется`);
  }
});

test('шипастый доспех (SCAG 121): КД 14 и Ловкость не больше +2, помеха Скрытности', () => {
  const h = hero('barbarian', 3, [['spiked-armor', 'armor']]);
  assert.equal(sheet(h).ac.v ?? sheet(h).ac, 16);
  const a = rules.items.get('spiked-armor').armor;
  assert.deepEqual([a.cat, a.stealth], ['medium', 'dis']);
});

test('Кинжал алого мага: 3к12 некротического только рукопашной', () => {
  const m = rules.items.get('red-wizard-blade').mods[0];
  assert.deepEqual([m.v, m.t, m.if], ['3d12', 'necro', 'atk:melee']);
});
