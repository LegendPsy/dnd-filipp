// Места окон (Алексей 2026-12-20: «у каждого окна закреплённые места… а заполняется по условиям»): что стоит
// в каком месте «Боя», решает ядро (engine/core/places.js). У героев всех подклассов на 3, 11 и 20 уровнях:
//  — мест всегда четыре и они названы одинаково (место не переезжает от героя к герою);
//  — каждая плитка стоит ровно в одном месте, имя плитки (key) не повторяется;
//  — в поле цены хода стоит только то, что стоит эту цену; «Провоцированную атаку» можно поставить всегда, а сама она
//    встаёт у пустой реакции;
//  — умение блока класса знает свою группу, группа общего запаса — это запас, за который платят несколько умений;
//  — свой выбор игрока (fight.pick) стоит поверх и не теряет порядок: в блоке класса тоже (по группам не пересобирается).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { fightPlaces, FIGHT_PLACES, poolUsers, poolOf } from '../../engine/core/places.js';
import { walk } from '../rules/helpers.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { ART20 } from '../../samples/art20.js';

const bundle = rules2014();
const rules = makeRules(bundle);

/** @param {(tag: string, hero: any, sheet: any) => void} each */
function everyHero(each) {
  for (const cls of bundle.classes) {
    for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
      walk(sub.id, bundle, (l, hero) => { if ([3, 11, 20].includes(l)) each(`${cls.n} (${sub.n}) ${l} ур.`, hero, derive(hero, rules)); }, cls.id);
    }
  }
  for (const [tag, hero] of /** @type {[string, any][]} */ ([['волшебник 20', WIZ20], ['изобретатель 20', ART20]])) each(tag, hero, derive(hero, rules));
}

test('места «Боя»: одни и те же у всех героев, плитка стоит ровно в одном месте', () => {
  let n = 0;
  everyHero((tag, hero, sheet) => {
    const P = fightPlaces(hero, sheet, rules);
    const lists = [P.action, P.bonus, P.reaction, P.elements, P.cls];
    assert.deepEqual(lists.map((l) => l.id), FIGHT_PLACES, tag);
    const seen = new Set();
    for (const l of lists) {
      for (const r of l.all) {
        assert.equal(r.place, l.id, `${tag}: ${r.key} записан в чужое место`);
        assert.ok(!seen.has(r.key), `${tag}: ${r.key} стоит дважды`);
        seen.add(r.key);
        n++;
      }
      // без своего выбора место показывает всё по порядку, кроме того, что в нынешнем теле невозможно («Лечение ячейкой в облике»)
      // и небоевого быстрого («Обнаружение мыслей»): его ставит сам игрок (само оно встаёт, только когда место иначе пустое)
      const keen = l.all.some((r) => !r.calm);
      const off = l.all.filter((r) => /(^|&)\s*form\b/.test(String(rules.acts.get(r.act?.id)?.a?.if || '')));
      if (l.id !== 'fight.reaction') assert.deepEqual(l.items.map((r) => r.key), l.all.filter((r) => !off.includes(r) && !(keen && r.calm)).map((r) => r.key), tag);
    }
    for (const r of P.bonus.all) assert.equal(r.cost, 'bonus', `${tag}: ${r.key}`);
    for (const r of P.reaction.all) assert.equal(r.cost, 'reaction', `${tag}: ${r.key}`);
    for (const r of P.action.all) assert.ok(r.cost !== 'bonus' && r.cost !== 'reaction', `${tag}: ${r.key}`);
    // порядок внутри поля цены хода — по важности (rank не убывает)
    for (const l of [P.action, P.bonus, P.reaction]) for (let i = 1; i < l.all.length; i++) assert.ok(l.all[i - 1].rank <= l.all[i].rank, `${tag}: порядок ${l.id}`);
    const own = P.reaction.all.map((r) => r.key).filter((k) => k !== 'basic:opportunity');
    assert.equal(P.reaction.all.length, own.length + 1, `${tag}: провоцированную атаку можно поставить всегда`);
    assert.deepEqual(P.reaction.items.map((r) => r.key), own.length ? own : ['basic:opportunity'], `${tag}: сама провоцированная атака стоит у пустой реакции`);
  });
  assert.ok(n > 2000, `плиток проверено: ${n}`);
});

// Алексей 2026-12-30: «его можно реализовать в бою, потому что оно мгновенное, его не нужно час или минуту колдовать…
// заклинания, которые колдуются час или накладываются ритуалом… в бою не будут работать… нужно проверку сделать».
// До этого решало, что заклинание делает: 108 быстрых («Изгнание», «Врата») поставить было нельзя, а 44 долгих
// («Магический круг», «Освящение») стояли.
test('поставить на «Бой» можно каждое заклинание, которое успевают за ход, и ни одного долгого: все заклинания правил', () => {
  /** @param {any[]} spells @param {any[]} [attacks] */
  const at = (spells, attacks = []) => { const P = fightPlaces({ state: {} }, { spells, attacks, acts: [], res: {} }, rules); return [P.action, P.bonus, P.reaction]; };
  const COSTS = ['action', 'bonus', 'reaction'];
  let quick = 0, slow = 0;
  for (const rec of rules.spells.values()) {
    const key = `spell:${rec.id}`, i = COSTS.indexOf(rec.time), L = at([{ id: rec.id }]);
    assert.deepEqual(L.map((l) => l.all.some((r) => r.key === key)), COSTS.map((_, k) => k === i), `${rec.n}: накладывают ${rec.time}`);
    // то же заклинание строкой атаки (с уроном): долгому на «Бое» не место и так
    const A = at([{ id: rec.id }], [{ kind: 'spell', with: rec.id }]);
    assert.equal(A.some((l) => l.all.some((r) => r.key === `atk:${rec.id}`)), i >= 0, `${rec.n}: атака, накладывают ${rec.time}`);
    // только ритуалом (книга, черта) — на 10 минут дольше
    assert.ok(!at([{ id: rec.id, ritual: 'only' }]).some((l) => l.all.some((r) => r.key === key)), `${rec.n}: только ритуалом`);
    if (i >= 0) quick++; else slow++;
  }
  assert.ok(quick > 400 && slow > 70, `быстрых ${quick}, долгих ${slow}`);
  // умение делает долгое заклинание быстрым: решает время у героя
  assert.deepEqual(at([{ id: 'find-familiar', time: 'action' }])[0].all.map((r) => r.key).includes('spell:find-familiar'), true);
});

test('быстрое небоевое само на «Бой» не встаёт, но выбранное игроком стоит', () => {
  const sheet = { spells: [{ id: 'light' }, { id: 'mass-heal' }, { id: 'gate' }], attacks: [], acts: [], res: {} };
  const free = fightPlaces({ state: {} }, sheet, rules).action;
  assert.deepEqual(free.items.map((r) => r.key), ['spell:mass-heal']);
  assert.deepEqual(free.all.map((r) => r.key), ['spell:light', 'spell:gate', 'spell:mass-heal'], 'в списке по кругам');
  const mine = fightPlaces({ state: {}, prefs: { fight: { action: ['spell:gate', 'spell:light'] } } }, sheet, rules).action;
  assert.deepEqual(mine.items.map((r) => r.key), ['spell:gate', 'spell:light']);
});

test('блок класса: группа общего запаса — запас нескольких умений; запас одного умения живёт в его плитке', () => {
  let pools = 0, own = 0;
  everyHero((tag, hero, sheet) => {
    const P = fightPlaces(hero, sheet, rules);
    const users = poolUsers(sheet, rules);
    for (const id of P.pools) { assert.ok((users.get(id) || []).length > 1, `${tag}: общий запас ${id}`); assert.ok(sheet.res[id], `${tag}: запас ${id} есть у героя`); pools++; }
    let last = -1;
    // под полем стихий первыми стоят умения за те же очки ци
    const ki = P.elements.items.length ? ['ki'] : [];
    const order = [...ki, 'own', 'none', ...P.pools];
    for (const r of P.cls.items) {
      assert.equal(r.g, poolOf(sheet, rules, r.act), `${tag}: ${r.key}`);
      assert.ok(r.g === 'own' || r.g === 'none' || P.pools.includes(/** @type {string} */ (r.g)), `${tag}: ${r.key} в группе ${r.g}`);
      if (r.g === 'own') own++;
      // свой запас и без запаса — одним потоком первыми, общие запасы — следом, каждая группа подряд
      const at = r.g === 'own' || r.g === 'none' ? order.indexOf('own') : order.indexOf(/** @type {string} */ (r.g));
      assert.ok(at >= last, `${tag}: группы блока класса идут подряд (${r.key})`);
      last = at;
    }
  });
  assert.ok(pools > 50 && own > 100, `общих запасов ${pools}, своих ${own}`);
});

// Алексей 2026-12-23: «какие-то ячейки конфликтуют, какие-то занимают два места». Раньше блок класса пересобирал выбор
// по группам общих запасов: плитка стояла не там, куда её поставили
test('выбор игрока в каждом поле — ровно его порядок, у героев всех подклассов', () => {
  everyHero((tag, hero, sheet) => {
    const base = fightPlaces(hero, sheet, rules);
    const all = { action: base.action, bonus: base.bonus, reaction: base.reaction, cls: base.cls };
    // порядок, обратный тому, как поле заполняется само: группы запасов перемешаны
    const fight = Object.fromEntries(Object.entries(all).map(([k, l]) => [k, l.all.map((r) => r.key).reverse()]));
    const P = fightPlaces({ ...hero, prefs: { ...(hero.prefs || {}), fight } }, sheet, rules);
    for (const [k, l] of Object.entries({ action: P.action, bonus: P.bonus, reaction: P.reaction, cls: P.cls })) assert.deepEqual(l.items.map((r) => r.key), fight[k], `${tag}: ${k}`);
  });
});

test('свой выбор игрока стоит поверх: порядок его, пропавшее пропускается', () => {
  const hero = structuredClone(WIZ20);
  const base = fightPlaces(hero, derive(hero, rules), rules);
  const keys = base.action.all.map((r) => r.key);
  assert.ok(keys.length >= 3);
  hero.prefs = { ...(hero.prefs || {}), fight: { action: [keys[2], 'spell:нет-такого', keys[0]], reaction: [] } };
  const P = fightPlaces(hero, derive(hero, rules), rules);
  assert.deepEqual(P.action.items.map((r) => r.key), [keys[2], keys[0]]);
  assert.equal(P.action.picked, true);
  assert.equal(P.action.all.length, keys.length, 'всё, что можно поставить, остаётся в списке окна выбора');
  // игрок сам убрал всё из реакции — «Провоцированная атака» не подставляется
  assert.deepEqual(P.reaction.items, []);
  assert.equal(P.bonus.picked, false);
});
