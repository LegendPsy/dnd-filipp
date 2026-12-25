// Призванные вне контроля (summon.loose): низшие демоны враждебны сразу, высший демон спасается Харизмой в конце своего хода,
// элементаль выходит из-под контроля, если концентрация прервалась, дьявол Адского зова — после проваленной проверки Харизмы.
// Сколько остаётся вышедший из-под контроля после конца концентрации: «Руководство Занатара» и «Книга игрока», тексты заклинаний.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk } from './helpers.js';
import { checkHero } from '../../engine/format/hero.js';

const real = rules2014();
const bundle = standInBundle();
const rules = makeRules(bundle);

/** @type {any} */
let base = null;
walk('circle-of-the-land', bundle, (lvl, h) => { if (lvl === 17) base = structuredClone(h); }, 'druid');
base.state.prep = { druid: ['summon-lesser-demons', 'summon-greater-demon', 'conjure-elemental', 'infernal-calling'] };

/** Цепочка команд; src — что «выпадает» (число − 1 на любой кости). @param {any} h @param {any[]} cmds @param {number} [k] */
function run(h, cmds, k = 0) {
  let hero = h;
  /** @type {any} */
  let last = null;
  for (const cmd of cmds) {
    last = apply(hero, cmd, rules, { src: () => k });
    assert.equal(last.no ?? null, null, `${cmd.t}: ${last.no?.n}`);
    hero = last.hero;
  }
  return { hero, out: last.out, sum: derive(hero, rules).sum };
}

test('дьяволы Адского зова: шесть из SRD, по книге', () => {
  const by = (/** @type {string} */ id) => real.creatures.find((/** @type {any} */ x) => x.id === id);
  const devils = real.creatures.filter((/** @type {any} */ x) => x.sub === 'devil').map((/** @type {any} */ x) => x.id).sort();
  assert.deepEqual(devils, ['barbed-devil', 'bearded-devil', 'bone-devil', 'chain-devil', 'erinyes', 'horned-devil', 'ice-devil', 'imp', 'lemure', 'pit-fiend', 'spined-devil']);
  const b = by('barbed-devil');
  assert.deepEqual([b.ac, b.hpAvg, b.cr, b.xp, b.saves.str, b.senses.pp, b.actions.find((/** @type {any} */ a) => a.id === 'barbed-devil-flame').dmg[0].d], [15, 110, 5, 1800, 6, 18, '3d6']);
  const c = by('chain-devil');
  assert.deepEqual([c.ac, c.hpAvg, c.cr, c.actions[1].reach, c.reactions[0].save.dc], [16, 85, 8, 10, 14]);
  const bone = by('bone-devil');
  assert.deepEqual([bone.ac, bone.hpAvg, bone.speed.fly, bone.cr, bone.actions.find((/** @type {any} */ a) => a.id === 'bone-devil-sting').dmg], [19, 142, 40, 9, [{ d: '2d8 + 4', t: 'pierce' }, { d: '5d6', t: 'poi' }]]);
  assert.deepEqual([by('lemure').hpAvg, by('lemure').cr, by('spined-devil').hpAvg, by('bearded-devil').hpAvg], [13, 0, 22, 52]);
});

test('Адский зов: ПО 6 на ячейке 5, +1 за круг; только дьяволы; нужен рубин', () => {
  const ruby = run(base, [{ t: 'item.add', name: 'рубин 999 зм' }]);
  const uid = ruby.hero.bag.items.at(-1).uid;
  const cast = (/** @type {string} */ id, /** @type {number} */ slot) => apply(ruby.hero, { t: 'cast', spell: 'infernal-calling', slot, opts: { creature: id, comp: uid } }, rules, { src: () => 0 });
  assert.equal(cast('barbed-devil', 5).no ?? null, null);
  assert.equal(cast('chain-devil', 5).no?.code, 'bad-creature', 'ПО 8 на ячейке 5 не по силам');
  assert.equal(cast('chain-devil', 7).no ?? null, null);
  assert.equal(cast('bone-devil', 8).no ?? null, null);
  assert.equal(cast('dretch', 9).no?.code, 'bad-creature', 'демон — не дьявол');
});

test('низшие демоны: вне контроля с самого призыва, приказов не слушаются, уходят с заклинанием', () => {
  const r = run(base, [{ t: 'cast', spell: 'summon-lesser-demons', slot: 3 }, { t: 'summon.add', via: 'summon-lesser-demons', creature: 'dretch' }], 5);
  assert.equal(r.sum.length, 8);
  assert.ok(r.sum.every((/** @type {any} */ s) => s.loose));
  assert.deepEqual(checkHero(r.hero, rules).filter((/** @type {string} */ x) => !x.startsWith('state.prep')), []);
  const gone = run(r.hero, [{ t: 'conc.drop' }]);
  assert.equal(gone.sum.length, 0, 'без срока «вне контроля» уходят сразу');
});

test('высший демон: спасбросок Харизмы в конце его хода; успех — вне контроля; концентрация оборвалась — ещё 1к6 раундов', () => {
  const r = run(base, [{ t: 'cast', spell: 'summon-greater-demon', slot: 4, opts: { creature: 'barlgura' } }]);
  const uid = r.sum[0].uid;
  // бой: его ход, потом ваш ход — его ход кончился, спасбросок: к20 = 1 (src 0) — провал, слушается
  const fail = run(r.hero, [{ t: 'fight.start' }, { t: 'summon.turn', uid }, { t: 'turn.start' }], 0);
  assert.equal(fail.sum[0].loose, false);
  assert.equal(fail.hero.log.at(-1).kind, 'save');
  // к20 = 20 — успех
  const win = run(r.hero, [{ t: 'fight.start' }, { t: 'summon.turn', uid }, { t: 'turn.start' }], 19);
  assert.equal(win.sum[0].loose, true);
  assert.equal(apply(win.hero, { t: 'summon.order', uid }, rules).no?.code, 'loose');
  // концентрация прервана раньше срока: вне контроля остаётся на 1к6 раундов (выпало 6), потом уходит
  const stay = run(win.hero, [{ t: 'conc.drop' }], 5);
  assert.equal(stay.sum.length, 1);
  assert.deepEqual([stay.sum[0].free, stay.sum[0].left], [true, '6 round']);
  assert.deepEqual(checkHero(stay.hero, rules).filter((/** @type {string} */ x) => !x.startsWith('state.prep')), []);
  let h = stay.hero;
  for (let i = 0; i < 6; i++) h = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero;
  assert.equal(derive(h, rules).sum.length, 0, 'через 6 раундов ушёл');
  // слушался — уходит сразу
  assert.equal(run(r.hero, [{ t: 'conc.drop' }]).sum.length, 0);
});

test('элементаль: концентрация прервалась — вне контроля до часа от призыва; кончилось время — уходит', () => {
  const r = run(base, [{ t: 'cast', spell: 'conjure-elemental', slot: 5, opts: { creature: 'salamander' } }]);
  assert.equal(r.sum[0].loose, false);
  const after = run(r.hero, [{ t: 'rest.short' }]).hero; // час отдыха — заклинание кончилось само
  assert.equal(derive(after, rules).sum.length, 0);
  const broke = run(r.hero, [{ t: 'conc.drop' }]);
  assert.deepEqual([broke.sum.length, broke.sum[0].loose, broke.sum[0].free, broke.sum[0].left], [1, true, true, '1 h']);
});

test('дьявол Адского зова: проверка Харизмы провалена — вне контроля; концентрация оборвалась — ещё 3к6 минут', () => {
  const ruby = run(base, [{ t: 'item.add', name: 'рубин 999 зм' }]);
  const comp = ruby.hero.bag.items.at(-1).uid;
  const r = run(ruby.hero, [{ t: 'cast', spell: 'infernal-calling', slot: 5, opts: { creature: 'barbed-devil', comp } }]);
  const uid = r.sum[0].uid;
  assert.equal(run(r.hero, [{ t: 'conc.drop' }]).sum.length, 0, 'слушался — уходит с заклинанием');
  const lost = run(r.hero, [{ t: 'summon.loose', uid }]);
  assert.equal(lost.sum[0].loose, true);
  const stay = run(lost.hero, [{ t: 'conc.drop' }], 1); // 3к6, на каждой кости 2
  assert.deepEqual([stay.sum[0].free, stay.sum[0].left], [true, '6 min']);
  assert.equal(apply(r.hero, { t: 'summon.loose', uid: 'zz' }, rules).no?.code, 'none');
});
