// Псионическая сила («Котёл Таши», пси-воин и клинок души): бонусным действием вернуть одну потраченную кость
// псионической энергии; снова — после короткого или продолжительного отдыха. Пока все кости на месте, кнопка
// объясняет, что возвращать нечего, и использование не тратится.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { walk } from './helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);

/** @param {string} sub @param {string} cls @returns {any} */
function heroOf(sub, cls) {
  /** @type {any} */
  let hero;
  walk(sub, bundle, (/** @type {number} */ l, /** @type {any} */ h) => { if (l === 5) hero = structuredClone(h); }, cls);
  return hero;
}

for (const [sub, cls, act, res] of [['psi-warrior', 'fighter', 'psi-replenish', 'psionic-energy'], ['soulknife', 'rogue', 'psionic-recover', 'soulknife-energy']]) {
  test(`${sub}: вернуть одну потраченную кость бонусным действием, раз до отдыха`, () => {
    const hero = heroOf(sub, cls);
    const left = (/** @type {any} */ h) => derive(h, rules).res[res].left;
    const max = left(hero);
    assert.ok(max >= 4, `костей ${max}`);
    assert.equal(rules.acts.get(act)?.a?.cost, 'bonus');
    // все кости на месте: отказ, использование не потрачено
    const full = apply(hero, { t: 'use', act }, rules);
    assert.equal(full.no?.code, 'full');
    // потрачены две кости: возвращается одна
    const spent = structuredClone(hero);
    spent.state.res = { ...(spent.state.res || {}), [res]: 2 };
    assert.equal(left(spent), max - 2);
    const back = apply(spent, { t: 'use', act }, rules);
    assert.equal(back.no, undefined, JSON.stringify(back.no));
    assert.equal(left(back.hero), max - 1);
    // второй раз до отдыха нельзя
    assert.ok(apply(back.hero, { t: 'use', act }, rules).no, 'раз до отдыха');
    // после короткого отдыха снова можно
    const again = structuredClone(apply(back.hero, { t: 'rest.short' }, rules).hero);
    again.state.res = { ...(again.state.res || {}), [res]: 1 };
    assert.equal(apply(again, { t: 'use', act }, rules).no, undefined);
  });
}
