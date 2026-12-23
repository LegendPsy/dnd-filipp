// Броски по шагам (Алексей 2026-12-23: «сразу отмечено мимо… не спрашивали, попал я или не попал… не могу перейти к урону»):
//  — метательная вещь и удар вещью: сначала атака, урон — отдельной командой после «Попал», крит удваивает кости;
//  — заклинание со свитка с броском атаки: после «Попал» идёт его урон, даже если герой этого заклинания не знает;
//  — «Снаряд хаоса» с дублем: ещё одна атака уже оплачена; «Широкий удар» бьёт другого, отмеченную цель не ранит;
//  — яд на оружии при успехе спасброска ранит вполовину; кости хитов на коротком отдыхе возвращают хиты.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkCommand } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { standInBundle, walk } from './helpers.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });

/** Кости по списку, дальше — тройки. @param {number[]} vals */
const seq = (vals = []) => { let i = 0; return () => (vals[i++] ?? 3) - 1; };
/** @param {any} h @param {any} cmd @param {number[]} [vals] @param {any} [R] */
const run = (h, cmd, vals, R = rules) => {
  assert.deepEqual(checkCommand(cmd), []);
  const r = apply(h, cmd, R, { src: seq(vals) });
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  assert.deepEqual(checkHero(r.hero, R), []);
  return r;
};
/** Чародей стенда с одной вещью в сумке. @param {any} it */
const holding = (it) => { const h = structuredClone(FIXTURE.hero); h.bag.items = [{ uid: 'x1', ...it }]; return h; };
/** @param {any} r @param {string} kind */
const rolled = (r, kind) => r.events.filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === kind);

test('флакон кислоты: сначала только атака, урон — после «Попал», второй раз флакон не тратится', () => {
  const a = run(holding({ id: 'acid-vial', n: 2 }), { t: 'use', act: 'acid-vial-use', mode: 'hit' }, [15]);
  assert.equal(rolled(a, 'attack').length, 1);
  assert.equal(rolled(a, 'dmg').length, 0, 'урона до ответа мастера нет');
  assert.equal(a.hero.bag.items[0].n ?? 1, 1);
  const d = run(a.hero, { t: 'use', act: 'acid-vial-use', mode: 'dmg', hits: [false] }, [4, 5]);
  assert.equal(rolled(d, 'dmg')[0].total, 9);
  assert.equal(d.hero.bag.items[0].n ?? 1, 1);
  assert.equal(d.hero.state.blow, undefined);
  // урон того же флакона второй раз не бросить
  assert.equal(apply(d.hero, { t: 'use', act: 'acid-vial-use', mode: 'dmg', hits: [false] }, rules, { src: seq() }).no?.code, 'no-blow');
});

test('последний флакон ушёл из сумки вместе с броском, а урон его всё равно бросается; крит удваивает кости', () => {
  const a = run(holding({ id: 'acid-vial' }), { t: 'use', act: 'acid-vial-use', mode: 'hit' }, [20]);
  assert.equal(a.out.attack.crit, true);
  assert.equal(a.hero.bag.items.length, 0);
  const d = run(a.hero, { t: 'use', act: 'acid-vial-use', mode: 'dmg', hits: [true] }, [1, 2, 3, 4]);
  assert.equal(rolled(d, 'dmg')[0].dice.length, 4);
  assert.equal(rolled(d, 'dmg')[0].total, 10);
});

test('удар вещью одной командой (прежний вид): крит тоже удваивает кости урона', () => {
  const r = run(holding({ id: 'acid-vial' }), { t: 'use', act: 'acid-vial-use' }, [20, 1, 2, 3, 4]);
  assert.equal(rolled(r, 'dmg')[0].dice.length, 4);
});

test('преимущество словом мастера действует на бросок метательной вещи', () => {
  const r = run(holding({ id: 'acid-vial' }), { t: 'use', act: 'acid-vial-use', mode: 'hit', adv: 1 }, [4, 17]);
  assert.equal(rolled(r, 'attack')[0].dice.length, 2);
  assert.equal(rolled(r, 'attack')[0].adv, 1);
});

test('три щупальца жезла: урон только у попавших, у каждого свой', () => {
  const h = holding({ id: 'tentacle-rod', eq: 'main', att: true });
  const a = run(h, { t: 'use', act: 'tentacle-rod-b1', mode: 'hit' }, [5, 20, 11]);
  assert.equal(a.out.attacks.length, 3);
  const d = run(a.hero, { t: 'use', act: 'tentacle-rod-b1', mode: 'dmg', hits: [true, false] }, [2, 3, 6]);
  assert.deepEqual(rolled(d, 'dmg').map((e) => e.total), [5, 6]);
});

test('свиток «Палящий луч»: после броска атаки идёт урон лучей, со своей атакой свитка', () => {
  const a = run(holding({ id: 'spell-scroll-2nd-level', sp: 'scorching-ray' }), { t: 'use', act: scrollAct(2) }, [10, 11, 12]);
  assert.equal(rolled(a, 'attack').length, 3);
  assert.equal(rolled(a, 'attack')[0].total, 15, 'атака свитка 2 круга +5');
  const sh = derive(a.hero, rules);
  assert.equal(sh.shot.with, 'scorching-ray');
  assert.ok(!sh.attacks.some((/** @type {any} */ x) => x === sh.shot), 'в списке атак героя свитка нет');
  const d = run(a.hero, { t: 'attack', with: 'scorching-ray', slot: 2, mode: 'dmg', rays: [false, true] }, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(d.out.rays.map((/** @type {any} */ x) => x.total), [3, 18], 'второй луч — крит, костей вдвое');
});

/** Действие «прочесть» свитка этого круга. @param {number} lvl */
function scrollAct(lvl) {
  return /** @type {any} */ ([...rules.acts.values()].find((/** @type {any} */ x) => x.a.scroll === lvl)).a.id;
}

test('«Снаряд хаоса»: дубль на к8 оплачивает ещё одну атаку, без дубля её нет', () => {
  const a = run(holding({ id: 'spell-scroll-1st-level', sp: 'chaos-bolt' }), { t: 'use', act: scrollAct(1) }, [15]);
  const plain = run(a.hero, { t: 'attack', with: 'chaos-bolt', slot: 1, mode: 'dmg' }, [2, 5, 1]);
  assert.equal(plain.out.chaos.leap, false);
  assert.equal(plain.hero.state.rays, undefined);
  const twin = run(a.hero, { t: 'attack', with: 'chaos-bolt', slot: 1, mode: 'dmg' }, [4, 4, 1]);
  assert.equal(twin.out.chaos.leap, true);
  const next = run(twin.hero, { t: 'attack', with: 'chaos-bolt', slot: 1, ray: true }, [9]);
  assert.equal(rolled(next, 'attack').length, 1);
});

test('«Широкий удар» ранит другое существо: с отмеченной цели его урон не снимается', () => {
  const bundle = standInBundle();
  const R = makeRules(bundle);
  /** @type {any} */
  let h = null;
  walk('battle-master', bundle, (lvl, hero) => { if (lvl === 3) h = structuredClone(hero); }, 'fighter');
  h.build.lv.flatMap((/** @type {any} */ e) => (e.picks.maneuvers ? [e] : []))[0].picks.maneuvers = ['sweeping-attack', 'trip-attack', 'menacing-attack'];
  h.bag = { ...(h.bag || {}), items: [{ uid: 'z1', id: 'longsword', eq: 'main' }] };
  h = run(h, { t: 'foe.add', n: 'Гоблин', hp: 50 }, [], R).hero;
  const foe = h.state.foes[0].id;
  const act = 'man-sweeping-attack';
  const hit = run(h, { t: 'attack', with: 'z1', foe }, [15], R).hero;
  const plain = run(hit, { t: 'attack', with: 'z1', mode: 'dmg', foe }, [5], R);
  const wide = run(hit, { t: 'attack', with: 'z1', mode: 'dmg', foe, add: [{ act }] }, [5, 6], R);
  const cur = (/** @type {any} */ r) => r.hero.state.foes[0].hp.cur;
  assert.ok(wide.out.apart, 'урон второй цели назван отдельно');
  assert.equal(cur(wide), cur(plain));
});

test('яды на оружии: при успехе спасброска половина урона', () => {
  for (const id of ['serpent-venom-hit', 'wyvern-poison-hit', 'purple-worm-poison-hit']) assert.equal(rules.acts.get(id)?.a.save.half, true, id);
});

test('кости хитов на коротком отдыхе: бросаются, хиты возвращаются, итог назван', () => {
  const h = structuredClone(FIXTURE.hero);
  h.state.hp.cur = 5;
  const con = derive(h, rules).mod.con;
  const r = run(h, { t: 'rest.short', hd: 2 }, [2, 4]);
  assert.equal(rolled(r, 'hd').length, 2);
  assert.deepEqual(r.out.rested, { hd: 2, healed: 6 + 2 * con });
  assert.equal(r.hero.state.hp.cur, 5 + 6 + 2 * con);
});
