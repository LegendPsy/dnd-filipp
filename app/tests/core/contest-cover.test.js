// М8: захват, толчок, укрытие (PHB 2014, гл. 9 «Бой»: «Захват», «Толчок», «Укрытие»).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { standInBundle, walk } from '../rules/helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** @param {string} cls @param {string} sub @param {number} L */
function at(cls, sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls);
  return out;
}

/** @param {any} h @param {any} cmd @param {number} [v] выпадет на кубиках */
const go = (h, cmd, v = 10) => apply(h, cmd, rules, { src: () => v - 1 });

test('захват: Атлетика против итога цели, ничья — не вышло; вместо одной атаки', () => {
  // воин 5 уровня: две атаки за действие
  const f = at('fighter', 'champion', 5);
  const ath = derive(f, rules).skills.athletics.v;
  const h = go(go(f, { t: 'fight.start' }).hero, { t: 'turn.start' }).hero;
  const tie = go(h, { t: 'use', act: 'grapple', opts: { vs: 10 + ath } });
  assert.equal(tie.no, undefined);
  assert.equal(tie.out.contest.won, false, 'ничья — захват не вышел');
  assert.equal(tie.hero.state.turn.used.atk, 1, 'осталась одна атака действия Атака');
  const win = go(tie.hero, { t: 'use', act: 'grapple', opts: { vs: 9 + ath } });
  assert.equal(win.out.contest.won, true);
  // атаки кончились: третий захват требует действие, а оно потрачено
  assert.ok(go(win.hero, { t: 'use', act: 'grapple', opts: { vs: 1 } }).no);
});

test('толчок спрашивает, что сделать; без итога цели — подсказка, как сравнить', () => {
  const f = at('fighter', 'champion', 5);
  const ask = go(f, { t: 'use', act: 'shove' });
  assert.equal(ask.no?.code, 'need');
  assert.deepEqual(ask.no.need.from, ['prone', 'push']);
  const r = go(f, { t: 'use', act: 'shove', opts: { how: 'prone' } });
  assert.equal(r.no, undefined);
  assert.equal(r.out.contest.how, 'prone');
  assert.match(r.out.contest.n, /Акробатик/);
});

test('укрытие: +2 или +5 к КД и спасброскам Ловкости, снимается', () => {
  const f = at('fighter', 'champion', 5);
  const s0 = derive(f, rules);
  const half = go(f, { t: 'use', act: 'cover-half' });
  assert.equal(half.no, undefined);
  const s1 = derive(half.hero, rules);
  assert.equal(s1.ac - s0.ac, 2);
  assert.equal(s1.saves.dex.v - s0.saves.dex.v, 2);
  const three = derive(go(f, { t: 'use', act: 'cover-three' }).hero, rules);
  assert.equal(three.ac - s0.ac, 5);
  const off = go(half.hero, { t: 'act.end', id: 'cover-half' });
  assert.equal(derive(off.hero, rules).ac, s0.ac);
});
