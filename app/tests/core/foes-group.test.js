// Заклинание со спасброском по группе целей боя (Поле боя, хвост волны 2): кто спасся — ответ мастера по каждой цели;
// урон — одним броском на всех (успех — половина), состояния — проваливших; кончился эффект — состояния уходят.
// Порча и Вызов на дуэль: отметка «на нём» на проваливших. PHB 2014: «Огненный шар», «Удержание личности», «Порча».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { checkHero } from '../../engine/format/hero.js';
import { standInBundle, walk } from '../rules/helpers.js';
import { groupOn } from '../../engine/core/foes.js';

const bundle = standInBundle();
const rules = makeRules(bundle);
/** @type {any} */
let base = null;
walk('circle-of-the-land', bundle, (lvl, h) => { if (lvl === 9) base = structuredClone(h); }, 'druid');
base.state.prep = { druid: ['fireball', 'hold-person', 'bane', 'compelled-duel'] };

/** @param {any} h @param {any[]} cmds @param {number} [k] */
function run(h, cmds, k = 0) {
  let hero = h;
  /** @type {any} */
  let last = null;
  for (const cmd of cmds) {
    last = apply(hero, cmd, rules, { src: () => k });
    assert.equal(last.no ?? null, null, `${cmd.t}: ${last.no?.n}`);
    hero = last.hero;
  }
  return { hero, out: last.out };
}
const ok = (/** @type {any} */ h) => assert.deepEqual(checkHero(h, rules).filter((/** @type {string} */ x) => !x.startsWith('state.prep')), []);

const three = run(base, [{ t: 'fight.start' }, { t: 'foe.add', count: 3, hp: 40, ac: 12 }, { t: 'turn.start' }]).hero;

test('Огненный шар по трём целям: ядро спрашивает про каждую, урон одним броском, спасшейся половина', () => {
  const ask = apply(three, { t: 'cast', spell: 'fireball', slot: 3, opts: { foes: ['f1', 'f2', 'f3'] } }, rules);
  assert.equal(ask.no?.need?.field, 'saves.f1');
  assert.match(ask.no.n, /спасбросок Ловкости Сл \d+/);
  const r = run(three, [{ t: 'cast', spell: 'fireball', slot: 3, opts: { foes: ['f1', 'f2', 'f3'], saves: { f1: 'fail', f2: 'ok', f3: 'fail' } } }], 2);
  // 8к6, на каждой кости 3 — 24; спасшаяся — 12
  const hp = r.hero.state.foes.map((/** @type {any} */ f) => f.hp.cur);
  assert.deepEqual(hp, [16, 28, 16]);
  assert.deepEqual([r.out.foes.fail, r.out.foes.ok], [['f1', 'f3'], ['f2']]);
  ok(r.hero);
});

test('Удержание личности: проваливший парализован; концентрация прервалась — паралич ушёл; лишняя цель — отказ', () => {
  const r = run(three, [{ t: 'cast', spell: 'hold-person', slot: 3, opts: { foes: ['f1', 'f2'], saves: { f1: 'fail', f2: 'ok' } } }]);
  assert.deepEqual(r.hero.state.foes[0].cond, ['paralyzed']);
  assert.equal(r.hero.state.foes[1].cond, undefined);
  ok(r.hero);
  // паралич цели даёт преимущество атакам героя
  const end = run(r.hero, [{ t: 'conc.drop' }]);
  assert.equal(end.hero.state.foes[0].cond, undefined);
  assert.equal(apply(three, { t: 'cast', spell: 'hold-person', slot: 2, opts: { foes: ['f1', 'f2'], saves: { f1: 'fail', f2: 'ok' } } }, rules).no?.code, 'too-many');
});

test('Порча и Вызов на дуэль: отметка на проваливших, без состояний', () => {
  const r = run(three, [{ t: 'cast', spell: 'bane', slot: 1, opts: { foes: ['f1', 'f2', 'f3'], saves: { f1: 'fail', f2: 'fail', f3: 'ok' } } }]);
  assert.deepEqual([groupOn(r.hero.state, 'f1'), groupOn(r.hero.state, 'f3')], [['bane'], []]);
  ok(r.hero);
  const d = run(three, [{ t: 'cast', spell: 'compelled-duel', slot: 1, opts: { foes: ['f2'], saves: { f2: 'fail' } } }]);
  assert.deepEqual(groupOn(d.hero.state, 'f2'), ['compelled-duel']);
  assert.equal(apply(three, { t: 'cast', spell: 'compelled-duel', slot: 1, opts: { foes: ['f1', 'f2'], saves: { f1: 'fail', f2: 'fail' } } }, rules).no?.code, 'too-many');
});
