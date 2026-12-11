// М4 «подсказки в нужный момент»: события вокруг героя (moments), кость к уже брошенному к20 (offers {roll}),
// начало и конец хода. Герои — по настоящим правилам (подставной набор tests/rules/helpers.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { offers, moments, AROUND } from '../../engine/core/offers.js';
import { TRIGGERS } from '../../engine/format/dict.js';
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

test('все события «вокруг» — слова из словаря', () => {
  for (const t of AROUND) assert.ok(TRIGGERS[/** @type {keyof typeof TRIGGERS} */ (t)], t);
});

test('moments: только то, на что у героя есть ответ', () => {
  // чародей Дикой магии 6 уровня: «Изгиб удачи» — когда другое существо бросает к20
  const wild = moments(at('sorcerer', 'wild-magic', 6), rules);
  const roll = wild.find((m) => m.t === 'other-roll');
  assert.ok(roll, 'другое существо бросает к20');
  assert.ok(roll.names.length >= 1);
  assert.ok(!roll.n.includes('('), 'без пояснения в скобках');
  // у чародея 1 уровня Божественной души таких ответов нет
  assert.equal(moments(at('sorcerer', 'divine-soul', 1), rules).some((m) => m.t === 'ally-hit'), false);
});

test('Любимчик богов: к проваленному спасброску без названной Сл — кость к этому броску', () => {
  const h = at('sorcerer', 'divine-soul', 1);
  let i = 0;
  const vals = [5, 3, 4];
  const src = () => vals[i++] - 1;
  const save = apply(h, { t: 'roll.save', ab: 'dex' }, rules, { src });
  assert.equal(save.no, undefined);
  const id = save.out.roll ?? save.events.find((e) => e.t === 'roll')?.id;
  const before = save.hero.log.find((/** @type {any} */ e) => e.id === id).total;
  const o = offers(save.hero, { t: 'fail-save', roll: id }, rules);
  const fav = o.list.find((x) => x.id === 'favored-by-the-gods');
  assert.ok(fav?.can, 'можно');
  assert.equal(fav.cmd.opts.roll, id, 'команда знает, к какому броску');
  const r = apply(save.hero, fav.cmd, rules, { src });
  assert.equal(r.no, undefined);
  assert.equal(r.hero.log.find((/** @type {any} */ e) => e.id === id).total, before + 7, '2к4: 3 + 4');
});
