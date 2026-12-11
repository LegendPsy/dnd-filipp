// Мелочи М1 (волна 1): урон сам делится (Невероятное уклонение, Увёртливость, Мастер щитов),
// Неумирающий часовой срабатывает сам, Архидруид снимает голос и жесты у заклинаний друида.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** @param {string} cls @param {string} sub @param {number} L */
function at(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, cls);
  return out;
}
/** @param {any} hero @param {any} cmd */
const go = (hero, cmd) => apply(hero, cmd, rules, { src: () => 0 });

test('Увёртливость: спасбросок удался — урона нет, провален — половина; без неё — половина и весь', () => {
  const { hero } = at('rogue', 'thief', 7);
  const max = go(hero, { t: 'hp.damage', n: 0 }).hero.state.hp.cur;
  const ok = go(hero, { t: 'hp.damage', n: 20, dex: 'ok' });
  assert.equal(ok.no, undefined);
  assert.equal(ok.out.taken, 0);
  const fail = go(hero, { t: 'hp.damage', n: 21, dex: 'fail' });
  assert.equal(fail.out.taken, 10);
  assert.equal(fail.hero.state.hp.cur, max - 10);
  const low = at('rogue', 'thief', 5).hero;
  assert.equal(go(low, { t: 'hp.damage', n: 21, dex: 'ok' }).out.taken, 10);
  assert.equal(go(low, { t: 'hp.damage', n: 21, dex: 'fail' }).out.taken, 21);
});

test('Невероятное уклонение: урон атаки вдвое, тратит реакцию; второй раз в раунд — отказ', () => {
  const { hero } = at('rogue', 'thief', 5);
  const f = go(go(hero, { t: 'fight.start' }).hero, { t: 'hp.damage', n: 15, dodge: true });
  assert.equal(f.no, undefined);
  assert.equal(f.out.taken, 7);
  assert.equal(f.hero.state.turn.used.reaction, 1);
  assert.equal(go(f.hero, { t: 'hp.damage', n: 10, dodge: true }).no?.code, 'no-reaction');
  assert.equal(go(hero, { t: 'use', act: 'uncanny-dodge' }).no?.code, 'in-damage');
  assert.equal(go(at('rogue', 'thief', 4).hero, { t: 'hp.damage', n: 10, dodge: true }).no?.code, 'none');
});

test('Неумирающий часовой: вместо 0 хитов 1 само, раз до долгого отдыха; нажатие не нужно', () => {
  const { hero, sh } = at('paladin', 'oath-of-the-ancients', 15);
  assert.equal(sh.acts.find((/** @type {any} */ a) => a.id === 'undying-sentinel').cost, 'auto');
  const cur = go(hero, { t: 'hp.damage', n: 0 }).hero.state.hp.cur;
  const r = go(hero, { t: 'hp.damage', n: cur + 3 });
  assert.equal(r.hero.state.hp.cur, 1);
  assert.equal(r.out.kept, 'undying-sentinel');
  const again = go(r.hero, { t: 'hp.damage', n: 5 });
  assert.equal(again.hero.state.hp.cur, 0);
});

test('природное оружие рас: когти, рога, укус дают кость и вид урона безоружного удара', async () => {
  const { rules2014 } = await import('../../rules/2014/index.js');
  const find = (/** @type {string} */ id) => rules2014().races.flatMap((/** @type {any} */ r) => [...(r.feats || []), ...(r.subs || []).flatMap((/** @type {any} */ s) => s.feats || [])]).find((/** @type {any} */ f) => f.id === id);
  for (const [id, d, t] of [['tortle-claws', 4, 'slash'], ['horns', 6, 'pierce'], ['bite', 6, 'pierce'], ['hooves', 4, 'blunt']]) {
    const f = find(String(id));
    assert.ok(f, String(id));
    assert.deepEqual(f.mods, [{ k: 'unarmed.die', v: d }, { k: `unarmed.type.${t}` }], String(id));
  }
});

test('Упорный: проваленный спасбросок перебрасывается за использование', () => {
  const { hero } = at('fighter', 'champion', 9);
  const r = go(hero, { t: 'roll.save', ab: 'wis' });
  const rr = go(r.hero, { t: 'reroll', roll: r.out.roll, via: 'indomitable' });
  assert.equal(rr.no, undefined);
  assert.equal(rr.hero.state.res.indomitable, 1);
});
